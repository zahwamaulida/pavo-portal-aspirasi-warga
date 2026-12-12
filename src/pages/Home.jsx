import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { faqs, steps } from '../data/mock'
import { fmtNum, getPublicStats, listPublicReports } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { Placeholder, StatusBadge } from '../components/ui'

function Faq() {
  const [open, setOpen] = useState(null)
  return (
    <div className="mx-auto max-w-2xl space-y-2">
      {faqs.map((f, i) => (
        <div key={f.q} className="card">
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold"
          >
            {f.q}
            <ChevronDown className={`h-4 w-4 shrink-0 transition ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="px-4 pb-4 text-sm text-slate-600">{f.a}</p>}
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const { data: st } = useAsync(getPublicStats, [])
  const { data: latest } = useAsync(() => listPublicReports({ limit: 3 }), [])
  const stats = [
    { label: 'Total Pengaduan', value: fmtNum(st?.total), note: 'Seluruh laporan masuk' },
    { label: 'Sedang Diproses', value: fmtNum(st?.diproses), note: 'Dalam penanganan' },
    { label: 'Selesai Ditangani', value: fmtNum(st?.selesai), note: 'Tuntas' },
    { label: 'Aspirasi Terkumpul', value: fmtNum(st?.aspirasi), note: 'Dari warga' },
  ]
  const featured = latest ?? []
  return (
    <>
      <section
        className="relative bg-pavo-900 bg-cover bg-center py-28 text-center text-white"
        style={{ backgroundImage: "url('/img/hero.png')" }}
      >
        <div className="absolute inset-0 bg-pavo-900/70" />
        <div className="relative px-4">
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
            Suara Warga,<br />
            <span className="text-emerald-300">Langkah Nyata</span> untuk Desa
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-pavo-100">
            Sampaikan aspirasi pembangunan dan pengaduan lingkungan lewat satu portal yang terbuka dan bisa dipantau.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/lapor" className="btn bg-emerald-500 text-white hover:bg-emerald-600">Buat Laporan Sekarang</Link>
            <Link to="/laporan" className="btn border border-white/40 text-white hover:bg-white/10">Lihat Alur Kerja & Verifikasi</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="eyebrow">Transparansi publik</p>
        <h2 className="text-2xl font-bold">Capaian Aspirasi & Penanganan</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card p-4">
              <div className="text-xs text-slate-500">{s.label}</div>
              <div className="mt-1 text-3xl font-extrabold">{s.value}</div>
              <div className="mt-1 text-[11px] text-pavo-600">{s.note}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 text-center">
        <h2 className="text-2xl font-bold">4 Langkah Mudah Pengaduan Warga</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="card p-5 text-left">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pavo-100 font-bold text-pavo-700">{s.n}</div>
              <h3 className="mt-3 font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">Keterbukaan publik</p>
            <h2 className="text-2xl font-bold">Aspirasi & Pengaduan Terkini</h2>
          </div>
          <Link to="/laporan" className="text-sm font-semibold text-pavo-700">Lihat semua →</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {featured.map((r) => (
            <Link to={`/laporan/${r.id}`} key={r.id} className="card overflow-hidden transition hover:shadow-md">
              {r.img ? <img src={r.img} alt={r.title} className="h-40 w-full object-cover" /> : <Placeholder className="h-40" label="Belum ada foto" />}
              <div className="space-y-2 p-4">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  {r.category} <StatusBadge status={r.status} />
                </div>
                <h3 className="font-bold leading-snug">{r.title}</h3>
                <p className="line-clamp-2 text-sm text-slate-600">{r.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <p className="eyebrow text-center">Seputar Aduan</p>
        <h2 className="mb-6 text-center text-2xl font-bold">Pertanyaan yang Sering Diajukan</h2>
        <Faq />
      </section>
    </>
  )
}