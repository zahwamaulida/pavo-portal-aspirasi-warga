import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Placeholder } from '../components/ui'
import { getPublicReport } from '../lib/api'
import { useAsync } from '../lib/useAsync'

export default function Documentation() {
  const { id } = useParams()
  const { data: r, loading, error } = useAsync(() => getPublicReport(id), [id])

  if (loading) return <div className="py-24 text-center text-sm text-slate-500">Memuat dokumentasi...</div>
  if (error || !r) return <div className="py-24 text-center text-sm">Dokumentasi tidak ditemukan.</div>

  const before = r.photos.find((p) => p.kind === 'sebelum') ?? r.photos.find((p) => p.kind === 'laporan')
  const afterPhotos = r.photos.filter((p) => p.kind === 'sesudah')
  const progress = r.photos.filter((p) => p.kind === 'progres')

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to={`/laporan/${id}`} className="flex items-center gap-1 text-sm text-pavo-700">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Detail Laporan
      </Link>
      <p className="eyebrow mt-6">Dokumentasi hasil penanganan resmi</p>
      <h1 className="mt-1 text-2xl font-bold">{r.title}</h1>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-bold">Bukti Dokumentasi Visual: Perbandingan Sebelum vs Sesudah</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <figure className="card overflow-hidden">
            {before ? <img src={before.url} alt="Kondisi awal" className="h-56 w-full object-cover" /> : <Placeholder className="h-56" label="Belum ada foto awal" />}
            <figcaption className="p-3 text-xs text-slate-600">Kondisi Awal Laporan</figcaption>
          </figure>
          <figure className="card overflow-hidden">
            {afterPhotos[0] ? <img src={afterPhotos[0].url} alt="Setelah perbaikan" className="h-56 w-full object-cover" /> : <Placeholder className="h-56" label="Foto sesudah perbaikan belum tersedia" />}
            <figcaption className="p-3 text-xs text-slate-600">Sesudah Tuntas Perbaikan</figcaption>
          </figure>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-bold">Galeri Rangkaian Eksekusi Lapangan</h2>
        {progress.length + afterPhotos.slice(1).length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada dokumentasi pengerjaan.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {[...progress, ...afterPhotos.slice(1)].map((p) => (
              <img key={p.id} src={p.url} alt="Dokumentasi pengerjaan" className="h-36 w-full rounded-lg object-cover" />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
