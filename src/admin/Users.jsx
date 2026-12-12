import { useMemo, useState } from 'react'
import { Check, Search } from 'lucide-react'
import { statusTone } from './adminData'
import { errMsg, listUsers, verifyUser } from '../lib/api'
import { useAsync } from '../lib/useAsync'

const tabs = [
  { key: 'Semua', label: 'Semua' },
  { key: 'Menunggu', label: 'Menunggu Verifikasi' },
  { key: 'Aktif', label: 'Aktif' },
  { key: 'Nonaktif', label: 'Nonaktif' },
]

const inTab = (status, tab) =>
  tab === 'Semua' ||
  (tab === 'Menunggu' && status.startsWith('Menunggu')) ||
  (tab === 'Nonaktif' && status.startsWith('Nonaktif')) ||
  (tab === 'Aktif' && !status.startsWith('Menunggu') && !status.startsWith('Nonaktif'))

export default function Users() {
  const { data, loading, error, reload } = useAsync(listUsers, [])
  const rows = useMemo(() => data ?? [], [data])
  const [tab, setTab] = useState('Semua')
  const [q, setQ] = useState('')
  const [actionError, setActionError] = useState('')

  const list = rows.filter((r) => inTab(r.status, tab) && (r.nik + r.name + r.phone).toLowerCase().includes(q.toLowerCase()))

  const approve = async (id) => {
    try { await verifyUser(id); setActionError(''); await reload() }
    catch (e) { setActionError(errMsg(e)) }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Manajemen Pengguna</h1>
          <p className="mt-1 text-sm text-slate-600">Kelola data akun warga desa, peranan sistem, verifikasi NIK KTP, serta status hak akses pengguna.</p>
        </div>
      </div>

      {actionError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                tab === t.key ? 'bg-pavo-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label} ({rows.filter((r) => inTab(r.status, t.key)).length})
            </button>
          ))}
        </div>
        <div className="relative ml-auto min-w-52 max-w-xs flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Cari nama warga, NIK, atau nomor..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-10 p-4"><input type="checkbox" /></th>
              <th className="p-4">NIK & Tanggal Daftar</th>
              <th className="p-4">Pengguna / Warga</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((r) => (
              <tr key={r.id}>
                <td className="p-4"><input type="checkbox" /></td>
                <td className="p-4">
                  <div className="font-bold text-pavo-700">#{r.nik}</div>
                  <div className="text-[11px] text-slate-400">{r.date}</div>
                </td>
                <td className="p-4">
                  <div className="font-semibold">{r.name}</div>
                  <div className="text-[11px] text-slate-500">{r.area}</div>
                  <div className="text-[11px] font-medium text-emerald-700">{r.phone}</div>
                </td>
                <td className="p-4">
                  <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${statusTone(r.status)}`}>
                    {r.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    {r.status.startsWith('Menunggu') && (
                      <button onClick={() => approve(r.id)} className="rounded-lg bg-orange-500 p-2 text-white hover:bg-orange-600" title="Verifikasi NIK"><Check className="h-4 w-4" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {loading && <tr><td colSpan={5} className="p-10 text-center text-slate-500">Memuat data...</td></tr>}
            {error && <tr><td colSpan={5} className="p-10 text-center text-red-600">Gagal memuat data: {error.message}</td></tr>}
            {!loading && !error && list.length === 0 && (
              <tr><td colSpan={5} className="p-10 text-center text-slate-500">Tidak ada pengguna ditemukan.</td></tr>
            )}
          </tbody>
        </table>
        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          Menampilkan {list.length} dari {rows.length} pengguna
        </div>
      </div>
    </div>
  )
}