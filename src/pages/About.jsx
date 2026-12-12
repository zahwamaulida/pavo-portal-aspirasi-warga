import { MapPin } from 'lucide-react'
import { team } from '../data/mock'
import { Placeholder } from '../components/ui'

const goals = [
  { t: 'Transparansi', d: 'Seluruh laporan dan progresnya dapat dilihat publik.' },
  { t: 'Tindak Cepat', d: 'Verifikasi dan penanganan berjalan dengan target waktu jelas.' },
  { t: 'Bantuan Langsung', d: 'Warga bisa dibantu lewat WhatsApp atau datang ke balai desa.' },
]

export default function About() {
  return (
    <div className="mx-auto max-w-5xl space-y-14 px-4 py-12">
      <header className="text-center">
        <h1 className="text-3xl font-extrabold">Tentang PAVO</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
          Layanan aspirasi dan pengaduan warga Desa Sukamaju. Disampaikan warga, ditindaklanjuti bersama.
        </p>
      </header>

      <section>
        <h2 className="mb-6 text-center text-xl font-bold">Tujuan & Komitmen Layanan</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {goals.map((g) => (
            <div key={g.t} className="card p-5">
              <h3 className="font-bold">{g.t}</h3>
              <p className="mt-1 text-sm text-slate-600">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">Pengelola Layanan</h2>
        <p className="mb-6 mt-1 text-sm text-slate-600">
          Petugas desa yang memverifikasi, menindaklanjuti, dan melaporkan hasil penanganan aspirasi warga.
        </p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {team.map((m) => (
            <div key={m.name} className="card overflow-hidden">
              <img src={m.img} alt={m.name} className="h-48 w-full object-cover object-top" />
              <div className="p-3">
                <div className="text-sm font-bold leading-snug">{m.name}</div>
                <div className="text-xs font-semibold text-pavo-600">{m.role}</div>
                <p className="mt-2 text-xs text-slate-600">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-xl font-bold">Kantor & Kontak Balai Desa</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card space-y-3 p-5 text-sm">
            <div className="flex gap-2"><MapPin className="h-4 w-4 text-pavo-600" /> Alamat Kantor: Jl. Raya Desa No. 1, Sukamaju</div>
            <div>Jam Pelayanan: Senin–Kamis 08.00–15.00 · Jumat 08.00–11.30</div>
            <div>WhatsApp: 0812-3456-7890</div>
            <div>Email: aduan@pavo.id</div>
            <button className="btn-primary">Hubungi WhatsApp Balai</button>
          </div>
          {/* Ganti dengan iframe Google Maps / Leaflet */}
          <Placeholder className="min-h-56 rounded-xl" label="Peta Lokasi" />
        </div>
      </section>
    </div>
  )
}