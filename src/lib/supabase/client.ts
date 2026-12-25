import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const url     = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let browserClient: SupabaseClient<Database> | undefined;
let warned = false;

/** False until the Supabase keys are set; sign-in and saved data need them. */
export const HAS_SUPABASE = !!url && !!anonKey;

/** What a visitor sees when an account feature can't run yet. */
export const ACCOUNTS_OFFLINE = "Sign-in isn't available right now. Please try again later.";

/** Lazy browser singleton — created on first real use, not at module load,
 *  so a build/prerender pass with no Supabase env vars configured doesn't crash. */
export function getSupabase(): SupabaseClient<Database> {
  if (!url || !anonKey) {
    // The developer hint goes to the console once; visitors get plain words.
    if (!warned) {
      warned = true;
      console.warn("Supabase is not configured — set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
    }
    throw new Error(ACCOUNTS_OFFLINE);
  }
  if (!browserClient) browserClient = createClient<Database>(url, anonKey);
  return browserClient;
}

// Server client (for API routes / Server Actions) — created fresh per call, also lazy.
export function createServerClient(): SupabaseClient<Database> {
  if (!url) {
    throw new Error("Supabase is not configured — set NEXT_PUBLIC_SUPABASE_URL.");
  }
  return createClient<Database>(url, process.env.SUPABASE_SERVICE_ROLE_KEY ?? anonKey ?? "");
}
