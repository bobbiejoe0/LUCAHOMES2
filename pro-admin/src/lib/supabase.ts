import { createClient } from '@supabase/supabase-js'

// Use safe fallbacks so the app does not crash when env vars are missing in production.
// Network calls will fail gracefully and pages should handle errors via try/catch.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://invalid.supabase.local'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'invalid-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)