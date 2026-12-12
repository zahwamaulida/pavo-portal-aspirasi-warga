import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && key)

if (!supabaseConfigured) {
  console.warn('[PAVO] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi. Salin .env.example ke .env.local.')
}

// Placeholder agar aplikasi tetap render walau env belum diisi (request akan gagal dengan pesan error)
export const supabase = createClient(url || 'http://localhost:54321', key || 'missing-anon-key')
