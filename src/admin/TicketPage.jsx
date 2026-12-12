import { useMemo, useState } from 'react'
import { Archive, Check, ClipboardCheck, Download, Eye, Image, Inbox, Plus, RotateCw, Search, UserCheck, Users } from 'lucide-react'
import { ConfirmModal } from '../components/ui'
import { statusTone } from './adminData'
import { useAuth } from '../lib/AuthContext'
import { errMsg, listTickets, updateTicket, uploadPhotos } from '../lib/api'
import { useAsync } from '../lib/useAsync'

const tabs = [
  { key: 'Semua', label: 'Semua' },
  { key: 'Menunggu', label: 'Menunggu Verifikasi' },
  { key: 'Diproses', label: 'Diproses' },
  { key: 'Selesai', label: 'Selesai' },
]

function exportCsv(rows, filename) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const head = ['Tiket', 'Tanggal', 'Pelapor', 'Wilayah', 'WhatsApp', 'Kategori', 'Judul', 'Deskripsi', 'Status']
  const body = rows.map((r) => [r.id, r.date, r.name, r.area, r.phone, r.category, r.title, r.desc, r.status].map(esc).join(','))
  const blob = new Blob(['\ufeff' + [head.map(esc).join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

function ProgressModal({ ticket, onCancel, onSaved }) {
  const { user } = useAuth()
  const [status, setStatus] = useState(ticket.rawStatus === 'menunggu' ? 'disposisi' : ticket.rawStatus)
  const [progress, setProgress] = useState(ticket.progress || 0)
  const [response, setResponse] = useState(ticket.response)
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      await updateTicket(ticket.dbId, {
        status,
        progress: status === 'dikerjakan' ? Number(progress) : status === 'selesai' ? 100 : 0,
        official_response: response.trim() || null,
      })
      if (files.length) await uploadPhotos(user.id, ticket.dbId, files, status === 'selesai' ? 'sesudah' : 'progres')
      onSaved()
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <form onSubmit={save} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold">Perbarui Progres #{ticket.id}</h2>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Status</span>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="disposisi">Disposisi Terbit</option>
            <option value="dikerjakan">Sedang Dikerjakan</option>
            <option value="selesai">Selesai</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </label>
        {status === 'dikerjakan' && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Progres pengerjaan: {progress}%</span>
            <input type="range" min="5" max="95" step="5" className="w-full" value={progress} onChange={(e) => setProgress(e.target.value)} />
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Tanggapan resmi desa (tampil ke publik)</span>
          <textarea className="input min-h-24" value={response} onChange={(e) => setResponse(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Foto dokumentasi {status === 'selesai' ? '(hasil akhir)' : '(progres)'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="text-xs"
            onChange={(e) => setFiles(Array.from(e.target.files || []))} />
        </label>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCancel} className="btn-outline">Batal</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </div>
  )
}

function DetailModal({ ticket, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-xl">
        <div className="text-xs font-bold text-pavo-700">#{ticket.id} · {ticket.category}</div>
        <h2 className="text-lg font-bold">{ticket.title}</h2>
        <p className="text-sm text-slate-700">{ticket.desc}</p>
        <div className="text-xs text-slate-500">{ticket.name} · {ticket.area} · {ticket.phone}<br />{ticket.date} · {ticket.status}</div>
        {ticket.response && <p className="rounded-lg bg-pavo-50 p-3 text-xs italic">Tanggapan: {ticket.response}</p>}
        <div className="text-right"><button onClick={onClose} className="btn-outline">Tutup</button></div>
      </div>
    </div>
  )
}

function matchTab(status, tab) {
  if (tab === 'Semua') return true
  if (tab === 'Menunggu') return status.startsWith('Menunggu')
  if (tab === 'Diproses') return status.startsWith('Pengerjaan') || status.startsWith('Disposisi')
  return status.startsWith('Selesai')
}

export default function TicketPage({ title, subtitle, createLabel, type }) {
  const { data, loading, error, reload } = useAsync(() => listTickets(type), [type])
  const rows = useMemo(() => data ?? [], [data])
  const [actionError, setActionError] = useState('')
  const [toUpdate, setToUpdate] = useState(null)
  const [toView, setToView] = useState(null)
  const [tab, setTab] = useState('Semua')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [toVerify, setToVerify] = useState(null)

  const cats = useMemo(() => [...new Set(rows.map((r) => r.category))], [rows])
  const count = (t) => rows.filter((r) => matchTab(r.status, t)).length

  const list = rows.filter(
    (r) =>
      matchTab(r.status, tab) &&
      (!cat || r.category === cat) &&
      (r.id + r.name + r.title).toLowerCase().includes(q.toLowerCase())
  )

  const verify = async () => {
    try {
      await updateTicket(toVerify.dbId, { status: 'disposisi' })
      setActionError('')
      await reload()
    } catch (e) {
      setActionError(errMsg(e))
    }
    setToVerify(null)
  }

  const cards = [
    { label: `Total ${type === 'aduan' ? 'Pengaduan' : 'Aspirasi'}`, value: rows.length, note: 'Seluruh data masuk', icon: Inbox, box: 'bg-white', text: 'text-slate-900', noteC: 'text-slate-400' },
    { label: 'Perlu Verifikasi', value: count('Menunggu'), note: 'Membutuhkan tindakan', icon: ClipboardCheck, box: 'bg-amber-50/60 border-amber-200', text: 'text-amber-700', noteC: 'text-amber-600' },
    { label: 'Sedang Diproses', value: count('Diproses'), note: 'Dalam penanganan', icon: Users, box: 'bg-white', text: 'text-blue-700', noteC: 'text-blue-600' },
    { label: 'Terselesaikan', value: count('Selesai'), note: 'Tuntas', icon: UserCheck, box: 'bg-white', text: 'text-emerald-700', noteC: 'text-emerald-600' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline" onClick={() => exportCsv(list, `${type}-${new Date().toISOString().slice(0, 10)}.csv`)}><Download className="h-4 w-4" /> Ekspor Data</button>
          <button className="btn-primary"><Plus className="h-4 w-4" /> {createLabel}</button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className={`card flex items-center justify-between p-4 ${c.box}`}>
            <div>
              <div className={`text-xs ${c.text === 'text-slate-900' ? 'text-slate-500' : c.text}`}>{c.label}</div>
              <div className={`mt-1 text-3xl font-extrabold ${c.text}`}>{c.value}</div>
              <div className={`text-[11px] ${c.noteC}`}>{c.note}</div>
            </div>
            <div className="rounded-lg bg-slate-100 p-2.5 text-slate-600"><c.icon className="h-5 w-5" /></div>
          </div>
        ))}
      </div>

      {actionError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}

      <div className="card flex flex-wrap items-center gap-3 p-3">
        <div className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                tab === t.key ? 'bg-pavo-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label} ({count(t.key)})
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-1 flex-wrap items-center justify-end gap-2">
          <div className="relative min-w-52 max-w-xs flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input className="input pl-9" placeholder="Cari nomor tiket, nama pelapor, atau topik..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Semua Kategori</option>
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-10 p-4"><input type="checkbox" /></th>
              <th className="p-4">Tiket & Tanggal</th>
              <th className="p-4">Pelapor</th>
              <th className="p-4">Laporan Masalah</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((r) => (
              <tr key={r.id} className={r.status.startsWith('Menunggu') ? 'bg-amber-50/40' : ''}>
                <td className="p-4"><input type="checkbox" /></td>
                <td className="p-4">
                  <div className="font-bold text-pavo-700">#{r.id}</div>
                  <div className="text-[11px] text-slate-400">{r.date}</div>
                </td>
                <td className="p-4">
                  <div className="font-semibold">{r.name}</div>
                  <div className="text-[11px] text-slate-500">{r.area}</div>
                  <div className="text-[11px] font-medium text-emerald-700">{r.phone}</div>
                </td>
                <td className="max-w-sm p-4">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold">{r.category}</span>
                    {r.photos > 0 && <span className="flex items-center gap-1"><Image className="h-3 w-3" />{r.photos} Foto</span>}
                  </div>
                  <div className="mt-1 font-bold leading-snug">{r.title}</div>
                  <div className="text-xs text-slate-500">{r.desc}</div>
                </td>
                <td className="p-4">
                  <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${statusTone(r.status)}`}>
                    {r.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    {r.status.startsWith('Selesai') ? (
                      <button className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" title="Arsip"><Archive className="h-4 w-4" /></button>
                    ) : null}
                    <button onClick={() => setToView(r)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" title="Lihat detail"><Eye className="h-4 w-4" /></button>
                    {r.status.startsWith('Menunggu') && (
                      <button onClick={() => setToVerify(r)} className="rounded-lg bg-orange-500 p-2 text-white hover:bg-orange-600" title="Verifikasi">
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    {(r.status.startsWith('Pengerjaan') || r.status.startsWith('Disposisi')) && (
                      <button onClick={() => setToUpdate(r)} className="rounded-lg bg-pavo-700 p-2 text-white hover:bg-pavo-800" title="Perbarui progres"><RotateCw className="h-4 w-4" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {loading && <tr><td colSpan={6} className="p-10 text-center text-slate-500">Memuat data...</td></tr>}
            {error && <tr><td colSpan={6} className="p-10 text-center text-red-600">Gagal memuat data: {error.message}</td></tr>}
            {!loading && !error && list.length === 0 && (
              <tr><td colSpan={6} className="p-10 text-center text-slate-500">Tidak ada data yang cocok.</td></tr>
            )}
          </tbody>
        </table>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          Menampilkan {list.length} dari {rows.length} tiket
        </div>
      </div>

      <ConfirmModal
        open={!!toVerify}
        title="Verifikasi laporan ini?"
        text={toVerify ? `Tiket #${toVerify.id} akan diverifikasi dan diteruskan ke tim lapangan.` : ''}
        confirmLabel="Verifikasi"
        onCancel={() => setToVerify(null)}
        onConfirm={verify}
      />
      {toUpdate && <ProgressModal ticket={toUpdate} onCancel={() => setToUpdate(null)} onSaved={() => { setToUpdate(null); reload() }} />}
      {toView && <DetailModal ticket={toView} onClose={() => setToView(null)} />}
    </div>
  )
}