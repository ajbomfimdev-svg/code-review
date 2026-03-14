import { shallowRef, type ShallowRef } from 'vue'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let _ref: ShallowRef<SupabaseClient | null> | undefined

export function useSupabaseBrowser(): ShallowRef<SupabaseClient | null> {
  if (_ref) return _ref

  _ref = shallowRef<SupabaseClient | null>(null)

  if (import.meta.server) return _ref

  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl as string
  const key = config.public.supabaseAnonKey as string

  if (url && key) {
    _ref.value = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  }

  return _ref
}