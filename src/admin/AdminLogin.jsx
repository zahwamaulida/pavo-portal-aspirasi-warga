import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../components/ui'
import { useAuth } from '../lib/AuthContext'
import { errMsg } from '../lib/api'

export default function AdminLogin() {
  const nav = useNavigate()
  const loc = useLocation()
  const { signIn, signOut } = useAuth()
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const p = await signIn(id, pw)
      if (p?.role !== 'petugas' && p?.role !== 'admin') {
        await signOut()
        throw new Error('Akun ini bukan petugas/admin desa.')
      }
      nav(loc.state?.from || '/admin', { replace: true })
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen bg-white md:grid-cols-2">
      <div className="flex flex-col justify-center px-10 py-12 md:px-20">
        <h1 className="text-3xl font-extrabold text-pavo-800">Selamat Datang di Portal PAVO</h1>
        <p className="mt-3 max-w-sm text-sm text-slate-600">
          Sampaikan aspirasi warga, pantau perkembangan pembangunan, dan akses transparansi administrasi desa secara langsung, mudah, dan aman.
        </p>
      </div>
      <div className="flex items-center justify-center bg-slate-50 p-6">
        <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
          <h2 className="text-lg font-bold">Masuk ke PAVO</h2>
          <Field label="Nomor Identitas (NIK / WhatsApp / Email)">
            <input className="input" placeholder="Contoh: admin@desa.id" required value={id} onChange={(e) => setId(e.target.value)} />
          </Field>
          <Field label="Kata Sandi / PIN">
            <input type="password" className="input" placeholder="Masukkan kata sandi" required value={pw} onChange={(e) => setPw(e.target.value)} />
          </Field>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Memproses...' : 'Masuk'}</button>
          <Link to="/" className="block text-center text-xs text-slate-500">← Kembali ke portal warga</Link>
        </form>
      </div>
    </div>
  )
}
