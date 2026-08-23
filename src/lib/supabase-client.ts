import { createClient } from "@supabase/supabase-js";

/**
 * Singleton Supabase client, safe to import from client components — uses the
 * public anon/publishable key. Every repository talks to Postgres through
 * this. RLS policies (see supabase/schema.sql) control what the anon key can
 * actually do; the `users.password` column specifically is never reachable
 * through it (see users_public view / authenticate_user RPC).
 */
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);
