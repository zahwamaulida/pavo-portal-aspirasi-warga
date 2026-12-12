import { Bell, Calendar, CheckCircle2, Inbox, MapPin, Timer, Users } from 'lucide-react'
import { fmtNum, getDashboardStats, monthName } from '../lib/api'
import { useAsync } from '../lib/useAsync'

const icons = { inbox: Inbox, bell: Bell, users: Users, check: CheckCircle2, timer: Timer }
const toneText = { slate: 'text-slate-900', amber: 'text-amber-700', blue: 'text-blue-700', green: 'text-slate-900' }
const toneLabel = { slate: 'text-slate-500', amber: 'text-amber-700', blue: 'text-blue-700', green: 'text-slate-500' }
const toneIcon = {
  slate: 'bg-slate-100 text-slate-600', amber: 'bg-amber-100 text-amber-700',
  blue: 'bg-blue-100 text-blue-700', green: 'bg-emerald-100 text-emerald-700',
}
const chip = {
  green: 'bg-emerald-100 text-emerald-700', amber: 'bg-amber-100 text-amber-800', blue: 'bg-blue-100 text-blue-700',
}

const COLORS = ['#264032', '#fb923c', '#1d4ed8', '#9bd5b5', '#a78bfa', '#94a3b8']

function Donut({ categories }) {
  let offset = 25 // mulai dari jam 12
  const top = categories[0]
  return (
    <div className="relative h-40 w-40 shrink-0">
      <svg viewBox="0 0 36 36" className="h-full w-full">
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="5" />
        {categories.map((c) => {
          const el = (
            <circle
              key={c.name} cx="18" cy="18" r="15.915" fill="none" stroke={c.color} strokeWidth="5"
              strokeDasharray={`${c.pct} ${100 - c.pct}`} strokeDashoffset={offset}
            />
          )
          offset -= c.pct
          return el
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-2xl font-extrabold">{top ? `${top.pct}%` : '-'}</div>
        <div className="max-w-24 truncate text-[9px] font-semibold uppercase text-slate-500">{top?.name ?? 'Belum ada data'}</div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { data: st, loading, error } = useAsync(getDashboardStats, [])
  if (loading) return <div className="py-24 text-center text-sm text-slate-500">Memuat ringkasan...</div>
  if (error) return <div className="py-24 text-center text-sm text-red-600">Gagal memuat ringkasan: {error.message}</div>

  const total = st.total || 0
  const pct = (n) => (total ? `${((n / total) * 100).toFixed(1).replace('.0', '')}%` : '0%')
  const kpis = [
    { label: 'Total Pengaduan', value: fmtNum(st.total), unit: '', tone: 'slate', icon: 'inbox', chip: 'Semua laporan', chipTone: 'blue', note: 'Pengaduan + aspirasi' },
    { label: 'Perlu Verifikasi Segera', value: fmtNum(st.menunggu), unit: 'Tiket', tone: 'amber', icon: 'bell', chip: 'SLA < 24 Jam', chipTone: 'amber', note: 'Menunggu petugas' },
    { label: 'Sedang Dikerjakan', value: fmtNum(st.diproses), unit: 'Proyek', tone: 'blue', icon: 'users', chip: 'Dalam Pengerjaan', chipTone: 'blue', note: 'Disposisi & pengerjaan' },
    { label: 'Selesai Dituntaskan', value: fmtNum(st.selesai), unit: '', tone: 'green', icon: 'check', chip: `${pct(st.selesai)} Tuntas`, chipTone: 'green', note: 'Dari seluruh laporan' },
    { label: 'Rata-rata Durasi SLA', value: st.avg_days == null ? '-' : String(st.avg_days).replace('.', ','), unit: 'Hari', tone: 'slate', icon: 'timer', chip: 'Terima → selesai', chipTone: 'green', note: 'Target SOP ≤ 3,0 hari' },
  ]
  const trend = st.trend.map((t) => ({ m: monthName(new Date(t.month).getMonth()), in: t.in, done: t.done }))
  const max = Math.max(5, ...trend.map((t) => Math.max(t.in, t.done)))
  const catTotal = st.categories.reduce((a, c) => a + c.n, 0)
  const categories = st.categories.map((c, i) => ({
    name: c.name, n: c.n, pct: catTotal ? Math.round((c.n / catTotal) * 100) : 0, color: COLORS[Math.min(i, COLORS.length - 1)],
  }))
  const first = trend[0]?.m, last = trend[trend.length - 1]?.m
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Pusat Komando & Ringkasan Pelayanan Warga</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau kinerja penanganan aspirasi, verifikasi pengaduan masuk, dan SLA tindak lanjut aparatur desa secara realtime.
        </p>
        <button className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold">
          <Calendar className="h-4 w-4" /> 6 Bulan Terakhir
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => {
          const Icon = icons[k.icon]
          return (
            <div key={k.label} className="card p-4">
              <div className="flex items-start justify-between">
                <div className={`text-[11px] font-bold uppercase tracking-wide ${toneLabel[k.tone]}`}>{k.label}</div>
                <div className={`rounded-lg p-1.5 ${toneIcon[k.tone]}`}><Icon className="h-4 w-4" /></div>
              </div>
              <div className={`mt-3 text-3xl font-extrabold ${toneText[k.tone]}`}>
                {k.value} <span className="text-sm font-medium text-slate-500">{k.unit}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className={`rounded-full px-2 py-0.5 font-bold ${chip[k.chipTone]}`}>{k.chip}</span>
                <span className="text-slate-500">{k.note}</span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="card p-5 lg:col-span-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-bold">Tren Masuk & Penyelesaian Laporan</h2>
              <p className="text-xs text-slate-500">Periode {first} – {last}</p>
            </div>
            <div className="flex gap-3 text-[11px] font-semibold">
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-pavo-800" /> Laporan Diterima</span>
              <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-orange-400" /> Laporan Selesai</span>
            </div>
          </div>
          <div className="mt-6 flex h-56 items-end justify-between gap-3 border-b border-slate-200 px-2">
            {trend.map((t) => (
              <div key={t.m} className="flex h-full flex-1 items-end justify-center gap-1.5">
                <div className="w-3 rounded-t bg-pavo-800 sm:w-4" style={{ height: `${(t.in / max) * 100}%` }} title={`Diterima ${t.in}`} />
                <div className="w-3 rounded-t bg-orange-400 sm:w-4" style={{ height: `${(t.done / max) * 100}%` }} title={`Selesai ${t.done}`} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between px-2 text-[11px] font-semibold text-slate-600">
            {trend.map((t) => <span key={t.m} className="flex-1 text-center">{t.m} ({t.in})</span>)}
          </div>
        </section>

        <section className="card p-5 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-bold">Distribusi Kategori</h2>
              <p className="text-xs text-slate-500">Berdasarkan klasifikasi aduan masyarakat</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">{fmtNum(catTotal)} Total</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <Donut categories={categories} />
            <ul className="min-w-40 flex-1 space-y-3 text-xs">
              {categories.map((c) => (
                <li key={c.name} className="flex items-start justify-between gap-2">
                  <span className="flex items-start gap-2">
                    <i className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                    {c.name}
                  </span>
                  <span className="text-right font-bold">{c.pct}%<br /><span className="font-medium text-slate-500">({c.n})</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 flex items-center gap-3 rounded-lg bg-indigo-50 p-3 text-xs">
            <MapPin className="h-4 w-4 shrink-0 text-orange-600" />
            <div className="flex-1">
              <div className="font-bold">Wilayah Teraktif: {st.top_area?.name ?? '-'}</div>
              <div className="text-slate-600">{st.top_area ? `${st.top_area.n} laporan aktif dalam penanganan` : 'Belum ada laporan aktif'}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}