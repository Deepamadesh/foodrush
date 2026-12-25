import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "./env.js";
import { AppError } from "../utils/errors.js";

let adminClient: SupabaseClient | null = null;
let anonClient: SupabaseClient | null = null;

function ensureConfigured() {
  if (!isSupabaseConfigured || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(
      "Supabase is not configured. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in backend/.env.",
      503,
      "SUPABASE_NOT_CONFIGURED",
    );
  }
}

export function getSupabaseAdmin(): SupabaseClient {
  ensureConfigured();
  if (!adminClient) {
    adminClient = createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return adminClient;
}

export function getSupabaseAnon(): SupabaseClient {
  ensureConfigured();
  if (!anonClient) {
    anonClient = createClient(env.SUPABASE_URL!, env.SUPABASE_ANON_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return anonClient;
}
