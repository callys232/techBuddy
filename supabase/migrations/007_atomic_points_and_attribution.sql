-- ─── Atomic points ────────────────────────────────────────────────────────────
-- The old read-balance → write-balance flow in src/lib/points.ts raced: two
-- concurrent redeem/purchase requests could both pass the balance check and
-- spend the same points twice. These functions do the check and the write in
-- one statement, so Postgres row locking serialises them.

-- Optional idempotency key on the ledger. A webhook that fires twice for the
-- same payment (NOWPayments sends both "confirmed" and "finished") inserts
-- the same ref twice; the unique index makes the second one a no-op.
alter table public.points_transactions add column if not exists ref text;
create unique index if not exists points_tx_ref_idx
  on public.points_transactions (ref) where ref is not null;

create or replace function public.award_points(p_email text, p_amount integer, p_reason text, p_ref text default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  if p_amount <= 0 then
    raise exception 'amount must be positive';
  end if;

  begin
    insert into points_transactions (email, delta, reason, ref) values (p_email, p_amount, p_reason, p_ref);
  exception when unique_violation then
    -- Already credited for this ref — return the current balance unchanged.
    select balance into v_balance from points_balances where email = p_email;
    return coalesce(v_balance, 0);
  end;

  insert into points_balances (email, balance, updated_at) values (p_email, p_amount, now())
  on conflict (email) do update
    set balance = points_balances.balance + excluded.balance, updated_at = now()
  returning balance into v_balance;

  return v_balance;
end;
$$;

-- Returns the new balance, or raises 'insufficient_points' (SQLSTATE P0001).
create or replace function public.spend_points(p_email text, p_amount integer, p_reason text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  if p_amount <= 0 then
    raise exception 'amount must be positive';
  end if;

  update points_balances
     set balance = balance - p_amount, updated_at = now()
   where email = p_email and balance >= p_amount
  returning balance into v_balance;

  if not found then
    raise exception 'insufficient_points';
  end if;

  insert into points_transactions (email, delta, reason) values (p_email, -p_amount, p_reason);
  return v_balance;
end;
$$;

-- Only the server (service role) may call these.
revoke all on function public.award_points(text, integer, text, text) from public, anon, authenticated;
revoke all on function public.spend_points(text, integer, text) from public, anon, authenticated;

-- ─── Lead attribution ─────────────────────────────────────────────────────────
-- First-touch UTM/referrer data captured client-side (src/lib/attribution.ts),
-- so we can tell which Reddit post / subreddit actually produced a lead.
alter table public.quote_requests add column if not exists attribution jsonb;
alter table public.tool_leads     add column if not exists attribution jsonb;

-- ─── Resume members ───────────────────────────────────────────────────────────
-- The old update policy was `using (true)` for anon — anyone holding the
-- public anon key could rewrite any member's row. Restrict to the owner.
drop policy if exists "anon_update_own_resume_member" on public.resume_members;
create policy "update_own_resume_member"
  on public.resume_members for update
  to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'))
  with check (lower(email) = lower(auth.jwt() ->> 'email'));
