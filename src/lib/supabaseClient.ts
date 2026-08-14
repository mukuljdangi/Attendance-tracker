import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { mockSupabase } from './mockClient'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

const isConfigured = Boolean(supabaseUrl) && Boolean(supabaseAnonKey) && !supabaseUrl.includes('YOUR-PROJECT')

export const isDemoMode = !isConfigured

if (isDemoMode) {
  // eslint-disable-next-line no-console
  console.warn(
    'No Supabase project configured — running in demo mode with in-memory fake data. ' +
      'See README.md to connect a real Supabase project.',
  )
}

export const supabase = (isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : mockSupabase) as SupabaseClient
