-- ─── Processed payments ───────────────────────────────────────────────────────
-- Payment providers send several notifications for one payment (NOWPayments
-- sends "confirmed" then "finished", and retries). Anything that ADDS time or
-- value must run once per payment, so the handler inserts the payment id here
-- first and skips the work when the id already exists.

create table if not exists public.processed_payments (
  id          text        primary key,           -- "<provider>:<payment id>"
  email       text        not null,
  created_at  timestamptz not null default now()
);

alter table public.processed_payments enable row level security;
-- No anon/authenticated policies: only the service-role key touches this.

-- ─── Verified ad views ────────────────────────────────────────────────────────
-- Points for a sponsored video are only paid once the ad network confirms,
-- server to server, that the ad was actually shown. The network calls
-- /api/points/earn/watch-ad/postback with the watch session's jti as its
-- sub id; that route records the jti here, and watch-ad/complete refuses to
-- pay out for a jti that isn't in this table.

create table if not exists public.verified_ad_views (
  jti          text        primary key,
  network_ref  text,
  verified_at  timestamptz not null default now()
);

alter table public.verified_ad_views enable row level security;
-- No anon/authenticated policies: only the service-role key touches this.

create index if not exists verified_ad_views_verified_at_idx on public.verified_ad_views (verified_at);
