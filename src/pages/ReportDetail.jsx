import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { buildTimeline, getPublicReport } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { Placeholder, StatusBadge } from '../components/ui'

export default function ReportDetail() {
  const { id } = useParams()
  const { data: r, loading, error } = useAsync(() => getPublicReport(id), [id])

  if (loading) return <div className="py-24 text-center text-sm text-slate-500">Memuat laporan...</div>

  if (error || !r) {
    return (
      <div className="py-24 text-center">
        <p>{error ? `Gagal memuat laporan: ${error.message}` : 'Laporan tidak ditemukan.'}</p>
        <Link to="/laporan" className="btn-primary mt-4">Kembali</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex items-center justify-between text-sm">
        <Link to="/laporan" className="flex items-center gap-1 text-pavo-700">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Pantau Laporan
        </Link>
        <span className="text-slate-500">No. Aduan: <b>{r.code}</b></span>
      </div>

      <section className="card mt-4 p-6">
        <h2 className="mb-4 text-sm font-bold">Progres Penanganan Aduan</h2>
        <ol className="grid gap-4 sm:grid-cols-4">
          {buildTimeline(r.rawStatus, r.events).map((t, i) => (
            <li key={t.label} className="flex items-start gap-3">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  t.state === 'done'
                    ? 'bg-emerald-500 text-white'
                    : t.state === 'current'
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {t.state === 'done' ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <div>
                <div className="text-sm font-semibold">{t.label}</div>
                <div className="text-[11px] text-slate-500">{t.date}</div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card mt-4 space-y-4 p-6">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{r.category}</span>
          <StatusBadge status={r.status} />
        </div>
        <h1 className="text-xl font-bold">{r.title}</h1>
        <div className="text-xs text-slate-500">
          Dilaporkan oleh {r.reporter} · {r.location} · {r.date}
        </div>
        <p className="text-sm leading-relaxed text-slate-700">{r.desc}</p>
        {r.photos.filter((p) => p.kind === 'laporan').length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {r.photos.filter((p) => p.kind === 'laporan').map((p) => (
              <img key={p.id} src={p.url} alt={r.title} className="h-64 w-full rounded-lg object-cover" />
            ))}
          </div>
        ) : (
          <Placeholder className="h-40 rounded-lg" label="Belum ada foto" />
        )}
      </section>

      <section className="card mt-4 p-6">
        <h2 className="text-sm font-bold">Tanggapan Resmi Desa</h2>
        {r.response ? (
          <p className="mt-3 rounded-lg bg-pavo-50 p-4 text-sm italic text-pavo-900">"{r.response}"</p>
        ) : (
          <p className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">Belum ada tanggapan resmi dari desa.</p>
        )}
        <div className="mt-3 text-right">
          <Link to={`/dokumentasi/${r.id}`} className="text-sm font-semibold text-pavo-700">
            Lihat dokumentasi perbaikan →
          </Link>
        </div>
      </section>
    </div>
  )
}