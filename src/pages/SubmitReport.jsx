import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Lightbulb, Upload } from 'lucide-react'
import { ConfirmModal, Field } from '../components/ui'
import { useAuth } from '../lib/AuthContext'
import { createTicket, errMsg, listCategories } from '../lib/api'
import { useAsync } from '../lib/useAsync'

const types = [
  { id: 'aduan', title: 'Pengaduan Masalah', icon: AlertTriangle, desc: 'Jalan rusak, saluran air tersumbat, lampu mati, dsb.' },
  { id: 'aspirasi', title: 'Aspirasi & Usulan Desa', icon: Lightbulb, desc: 'Ide kegiatan atau program pembangunan.' },
]

export default function SubmitReport() {
  const nav = useNavigate()
  const [type, setType] = useState('aduan')
  const [open, setOpen] = useState(false)
  const [agree, setAgree] = useState(false)
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const { data: categories } = useAsync(listCategories, [])
  const [f, setF] = useState({ category: '', title: '', incident_date: '', location: '', description: '', is_anonymous: false })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || [])
    if (picked.length > 3) setError('Maksimal 3 foto.')
    else setError('')
    setFiles(picked.slice(0, 3))
  }

  const send = async () => {
    setBusy(true); setError('')
    try {
      await createTicket({ userId: user.id, type, ...f }, files)
      nav('/laporan')
    } catch (err) {
      setOpen(false)
      setError(err.partial
        ? `Laporan tersimpan (${err.partial.code}) tetapi foto gagal diunggah: ${errMsg(err)}`
        : errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Sampaikan Aduan & Ide Warga</h1>
      <p className="mt-1 text-sm text-slate-600">Formulir ini dapat diisi semua warga. Tidak perlu bingung, petugas desa siap membantu.</p>

      <ol className="mt-6 flex gap-2 text-xs font-semibold">
        {['Apa Masalahnya?', 'Di Mana Lokasinya?', 'Foto & Kirim'].map((s, i) => (
          <li key={s} className={`flex-1 rounded-lg px-3 py-2 ${i < 2 ? 'bg-pavo-100 text-pavo-800' : 'bg-slate-100 text-slate-500'}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      <form
        onSubmit={(e) => { e.preventDefault(); setOpen(true) }}
        className="card mt-6 space-y-5 p-6"
      >
        <div>
          <h2 className="font-bold">Pilih Jenis Laporan Anda</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {types.map(({ id, title, icon: Icon, desc }) => (
              <button
                type="button"
                key={id}
                onClick={() => setType(id)}
                className={`rounded-xl border p-4 text-left transition ${
                  type === id ? 'border-pavo-600 bg-pavo-50 ring-1 ring-pavo-600' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-5 w-5 text-pavo-700" />
                <div className="mt-2 font-semibold">{title}</div>
                <div className="text-xs text-slate-500">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        <Field label="Bidang / Bidang Masalah *">
          <select className="input" required value={f.category} onChange={set('category')}>
            <option value="">Pilih bidang</option>
            {(categories ?? []).map((c) => <option key={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Judul Laporan Singkat *" hint="Tuliskan inti masalah dengan singkat.">
          <input className="input" placeholder="Contoh: kerusakan jalan di Dusun Krajan" required minLength={5} maxLength={150} value={f.title} onChange={set('title')} />
        </Field>
        <Field label="Kapan Kejadian Ini Terjadi / Dikatahui? *">
          <input type="date" className="input" required max={new Date().toISOString().slice(0, 10)} value={f.incident_date} onChange={set('incident_date')} />
        </Field>
        <Field label="Di Mana Lokasinya? *" hint="Sebutkan dusun, RT/RW, atau patokan yang mudah dikenali.">
          <input className="input" placeholder="Contoh: Dusun Krajan RW 02, depan Masjid" required value={f.location} onChange={set('location')} />
        </Field>
        <Field label="Ceritakan Kondisi Selengkapnya *" hint="Tulis apa yang terjadi, di mana, dan dampaknya.">
          <textarea className="input min-h-28" required minLength={10} value={f.description} onChange={set('description')} />
        </Field>

        <div>
          <span className="mb-1.5 block text-sm font-semibold">Lampiran Foto (Sangat Membantu Petugas)</span>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:bg-slate-50">
            <Upload className="h-6 w-6 text-pavo-600" />
            <span className="text-sm font-semibold">Ambil Foto dari Kamera HP / Pilih Galeri</span>
            <span className="text-xs text-slate-500">Cukup 1–3 foto, maksimal 5 MB per foto</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={pickFiles} />
          </label>
          {files.length > 0 && <p className="mt-2 text-xs text-slate-600">Terpilih: {files.map((x) => x.name).join(', ')}</p>}
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-600">
          <input type="checkbox" className="mt-0.5" checked={f.is_anonymous} onChange={(e) => setF({ ...f, is_anonymous: e.target.checked })} />
          Rahasiakan nama saya di tampilan publik (petugas tetap dapat melihat identitas pelapor).
        </label>

        <label className="flex items-start gap-2 text-xs text-slate-600">
          <input type="checkbox" className="mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          Saya menyatakan bahwa keterangan di atas adalah benar dan bertanggung jawab atas laporan ini.
        </label>

        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-outline">Simpan Draf Laporan</button>
          <button className="btn-primary" disabled={!agree}>Kirim Laporan Sekarang</button>
        </div>
      </form>

      <ConfirmModal
        open={open}
        title="Apakah Anda yakin menyimpan pengaduan/aspirasi?"
        text="Setelah pengaduan/aspirasi tersimpan petugas akan memeriksa hasil data yang anda submit."
        confirmLabel={busy ? 'Menyimpan...' : 'Simpan'}
        onCancel={() => setOpen(false)}
        onConfirm={send}
      />
    </div>
  )
}