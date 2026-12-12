import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../components/ui'
import { useAuth } from '../lib/AuthContext'
import { errMsg } from '../lib/api'

export default function Login() {
  const nav = useNavigate()
  const loc = useLocation()
  const { signIn } = useAuth()
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      await signIn(id, pw)
      nav(loc.state?.from || '/', { replace: true })
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-white md:grid-cols-2">
      <div className="flex flex-col justify-center px-10 py-12 md:px-20">
        <h1 className="text-3xl font-extrabold text-pavo-800">Selamat Datang di Pavo</h1>
        <p className="mt-3 max-w-sm text-sm text-slate-600">
          Sampaikan aspirasi warga, pantau perkembangan pembangunan, dan akses transparansi administrasi desa secara langsung.
        </p>
      </div>
      <div className="flex items-center justify-center bg-slate-50 p-6">
        <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
          <h2 className="text-lg font-bold">Masuk ke Pavo</h2>
          <Field label="Nomor Identitas (NIK / WhatsApp / Email)">
            <input className="input" placeholder="Contoh: 3578xxxxxxxx0002" required value={id} onChange={(e) => setId(e.target.value)} />
          </Field>
          <Field label="Kata Sandi">
            <input type="password" className="input" placeholder="Masukkan kata sandi" required value={pw} onChange={(e) => setPw(e.target.value)} />
          </Field>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2"><input type="checkbox" /> Ingat saya</label>
            <span className="text-slate-400" title="Hubungi petugas desa untuk reset kata sandi">Lupa Kata Sandi?</span>
          </div>
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Memproses...' : 'Masuk'}</button>
          <div className="text-center text-xs text-slate-500">atau</div>
          <Link to="/daftar" className="btn-outline w-full">Belum punya akun? Daftar Akun Baru</Link>
        </form>
      </div>
    </div>
  )
}
