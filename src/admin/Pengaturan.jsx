import { useState } from 'react'
import { Check } from 'lucide-react'
import { Field } from '../components/ui'

function Toggle({ on, onChange, label, desc }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <div className="text-sm font-semibold">{label}</div>
        <div className="text-xs text-slate-500">{desc}</div>
      </div>
      <button
        type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-pavo-700' : 'bg-slate-300'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? 'left-5' : 'left-0.5'}`} />
      </button>
    </div>
  )
}

export default function Pengaturan() {
  const [s, setS] = useState({
    desa: 'Desa Sukamaju',
    alamat: 'Jl. Raya Desa No. 1, Sukamaju',
    wa: '0812-3456-7890',
    email: 'aduan@pavo.id',
    slaVerif: 24,
    slaSelesai: 3,
    jam: 'Senin – Kamis 08.00 – 15.00 WIB, Jumat 08.00 – 11.30 WIB',
    notifWa: true,
    notifEmail: false,
    notifPrioritas: true,
    maintenance: false,
  })
  const [saved, setSaved] = useState(false)
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value })
  const tog = (k) => (v) => setS({ ...s, [k]: v })

  const submit = (e) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Pengaturan Sistem</h1>
          <p className="mt-1 text-sm text-slate-600">Atur profil desa, target layanan, dan notifikasi portal PAVO.</p>
        </div>
        <button className="btn-primary">Simpan Perubahan</button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          <Check className="h-4 w-4" /> Pengaturan berhasil disimpan.
        </div>
      )}

      <section className="card space-y-4 p-6">
        <h2 className="font-bold">Profil Desa</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nama Desa"><input className="input" value={s.desa} onChange={set('desa')} /></Field>
          <Field label="Email Layanan"><input type="email" className="input" value={s.email} onChange={set('email')} /></Field>
          <Field label="Nomor WhatsApp Balai"><input className="input" value={s.wa} onChange={set('wa')} /></Field>
          <Field label="Alamat Kantor"><input className="input" value={s.alamat} onChange={set('alamat')} /></Field>
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-bold">Target Layanan (SLA)</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Batas Verifikasi Laporan (jam)"><input type="number" min="1" className="input" value={s.slaVerif} onChange={set('slaVerif')} /></Field>
          <Field label="Target Penyelesaian (hari)"><input type="number" min="1" className="input" value={s.slaSelesai} onChange={set('slaSelesai')} /></Field>
        </div>
        <Field label="Jam Pelayanan Balai Desa"><input className="input" value={s.jam} onChange={set('jam')} /></Field>
      </section>

      <section className="card divide-y divide-slate-100 p-6">
        <h2 className="pb-3 font-bold">Notifikasi & Sistem</h2>
        <Toggle on={s.notifWa} onChange={tog('notifWa')} label="Notifikasi WhatsApp ke warga" desc="Kirim kabar otomatis saat status laporan berubah." />
        <Toggle on={s.notifEmail} onChange={tog('notifEmail')} label="Notifikasi email ke petugas" desc="Kirim ringkasan laporan baru ke email petugas." />
        <Toggle on={s.notifPrioritas} onChange={tog('notifPrioritas')} label="Peringatan laporan prioritas" desc="Tandai tiket yang mendekati batas SLA." />
        <Toggle on={s.maintenance} onChange={tog('maintenance')} label="Mode pemeliharaan" desc="Tutup sementara pengiriman laporan baru dari warga." />
      </section>
    </form>
  )
}