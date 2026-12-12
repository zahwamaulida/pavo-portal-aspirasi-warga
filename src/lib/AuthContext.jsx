import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'

const AuthContext = createContext(null)

// NIK 16 digit dipakai sebagai "email" sintetis saat mendaftar (Supabase Auth butuh email).
export const nikToEmail = (nik) => `${nik}@warga.pavo.local`

async function fetchProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    const load = async (s) => {
      if (!alive) return
      setSession(s)
      if (s?.user) {
        try { const p = await fetchProfile(s.user.id); if (alive) setProfile(p) }
        catch { if (alive) setProfile(null) }
      } else {
        setProfile(null)
      }
      if (alive) setLoading(false)
    }
    supabase.auth.getSession().then(({ data }) => load(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      // jangan await query Supabase langsung di dalam callback ini (bisa deadlock) -> tunda
      setTimeout(() => load(s), 0)
    })
    return () => { alive = false; sub.subscription.unsubscribe() }
  }, [])

  // identifier: NIK / WhatsApp / Email
  const signIn = useCallback(async (identifier, password) => {
    const { data: email, error: e1 } = await supabase.rpc('resolve_login', { identifier })
    if (e1) throw e1
    if (!email) throw new Error('Akun tidak ditemukan. Periksa NIK / WhatsApp / email Anda.')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Kata sandi salah.' : error.message)
    const p = await fetchProfile(data.user.id)
    if (p && !p.active) {
      await supabase.auth.signOut()
      throw new Error('Akun Anda dinonaktifkan. Hubungi petugas desa.')
    }
    setProfile(p)
    return p
  }, [])

  const signUp = useCallback(async ({ nik, name, phone, dusun, rt, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email: nikToEmail(nik),
      password,
      options: { data: { nik, name, phone, dusun, rt } },
    })
    if (error) {
      if (/already registered/i.test(error.message)) throw new Error('NIK ini sudah terdaftar.')
      throw error
    }
    // Jika "Confirm email" di Supabase masih aktif, session = null -> akun tidak bisa langsung dipakai.
    if (data.session) await supabase.auth.signOut()
    return data
  }, [])

  const signOut = useCallback(() => supabase.auth.signOut(), [])

  const value = useMemo(
    () => ({
      session, profile, loading, signIn, signUp, signOut,
      user: session?.user ?? null,
      isStaff: profile?.role === 'petugas' || profile?.role === 'admin',
      isAdmin: profile?.role === 'admin',
    }),
    [session, profile, loading, signIn, signUp, signOut]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}
