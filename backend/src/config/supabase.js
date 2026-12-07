import { createClient } from '@supabase/supabase-js';
import { env, hasSupabaseConfig } from './env.js';

let cachedClient = null;

/**
 * Creates or returns the server-side Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Returns null when credentials have not been configured yet so local fallback store can run cleanly.
 */
export function getSupabaseClient() {
  if (!hasSupabaseConfig(env)) return null;
  if (!cachedClient) {
    cachedClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
  }
  return cachedClient;
}

