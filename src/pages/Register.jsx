import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ConfirmModal, Field } from '../components/ui'
import { useAuth } from '../lib/AuthContext'
import { errMsg, listRegions } from '../lib/api'
import { useAsync } from '../lib/useAsync'

export default function Register() {
  const nav = useNavigate()
  const { signUp } = useAuth()
  const { data: regions } = useAsync(listRegions, [])
  const [open, setOpen] = useState(false)
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [f, setF] = useState({ nik: '', name: '', phone: '', dusun: '', rt: '', password: '', confirm: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!/^\d{16}$/.test(f.nik)) return setError('NIK harus 16 digit angka.')
    if (f.password !== f.confirm) return setError('Konfirmasi kata sandi tidak sama.')
    setOpen(true)
  }

  const register = async () => {
    setBusy(true)
    try {
      await signUp({ nik: f.nik, name: f.name.trim(), phone: f.phone.trim(), dusun: f.dusun, rt: f.rt.trim(), password: f.password })
      nav('/masuk')
    } catch (err) {
      setOpen(false)
      setError(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-white px-4 py-10">
      <form onSubmit={submit} className="mx-auto max-w-md space-y-4">
        <h1 className="text-center text-xl font-bold">Daftar Akun Warga PAVO</h1>
        <p className="text-center text-sm text-slate-500">
          Daftarkan akun Anda untuk menyampaikan aduan, memantau laporan, dan menerima notifikasi.
        </p>
        <div className="rounded-lg bg-pavo-50 p-3 text-xs text-pavo-800">
          Keamanan Data Warga Dijamin. Data NIK hanya dipakai untuk verifikasi warga Desa Sukamaju.
        </div>
        <Field label="Nomor Induk Kependudukan (NIK) *" hint="16 digit sesuai KTP.">
          <input className="input" inputMode="numeric" maxLength={16} pattern="\d{16}" placeholder="16 digit angka NIK" required value={f.nik} onChange={set('nik')} />
        </Field>
        <Field label="Nama Lengkap *"><input className="input" placeholder="Contoh: Budi Santoso" required value={f.name} onChange={set('name')} /></Field>
        <Field label="Nomor WhatsApp *"><input className="input" inputMode="tel" placeholder="08xx-xxxx-xxxx" required value={f.phone} onChange={set('phone')} /></Field>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Field label="Pilih Dusun Tempat Tinggal *">
              <select className="input" required value={f.dusun} onChange={set('dusun')}>
                <option value="">Pilih Dusun / Lingkungan</option>
                {(regions ?? []).map((r) => <option key={r.id}>{r.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Nomor RT *"><input className="input" placeholder="01" required value={f.rt} onChange={set('rt')} /></Field>
        </div>
        <Field label="Buat Kata Sandi *"><input type="password" className="input" minLength={8} required value={f.password} onChange={set('password')} /></Field>
        <Field label="Konfirmasi Kata Sandi *"><input type="password" className="input" minLength={8} required value={f.confirm} onChange={set('confirm')} /></Field>
        <label className="flex items-start gap-2 text-xs text-slate-600">
          <input type="checkbox" className="mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          Saya menyetujui kebijakan privasi dan menyatakan data yang saya isi benar sesuai identitas.
        </label>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <button className="btn-primary w-full" disabled={!agree}>Daftar Akun Sekarang</button>
        <p className="text-center text-xs text-slate-500">
          Sudah punya akun? <Link to="/masuk" className="font-semibold text-pavo-700">Masuk di sini</Link>
        </p>
        <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
          Perlu Bantuan Pendaftaran Langsung? Kunjungi Balai Desa pada jam pelayanan.
        </div>
      </form>

      <ConfirmModal
        open={open}
        title="Apakah Anda yakin ingin melanjutkan?"
        text="Setelah akun berhasil daftar, petugas akan memeriksa data anda. Jika valid, anda akan dihubungi petugas melalui WhatsApp."
        confirmLabel={busy ? 'Memproses...' : 'Daftar'}
        onCancel={() => setOpen(false)}
        onConfirm={register}
      />
    </div>
  )
}
