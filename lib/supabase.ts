import { createClient } from '@supabase/supabase-js'

/**
 * Client Supabase avec la service_role key.
 * Utilisé uniquement dans les API routes (côté serveur).
 * Les variables d'env sans NEXT_PUBLIC_ ne sont jamais exposées au client.
 */
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)
