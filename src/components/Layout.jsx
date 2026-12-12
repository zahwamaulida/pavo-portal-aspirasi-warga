import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { Landmark } from 'lucide-react'

const links = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/lapor', label: 'Cara Melapor' },
  { to: '/laporan', label: 'Pantau Laporan' },
  { to: '/tentang', label: 'Tentang Kami' },
]

function Navbar() {
  const { user, profile, isStaff, signOut } = useAuth()
  const nav = useNavigate()
  const logout = async () => { await signOut(); nav('/') }
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="leading-tight">
          <div className="text-lg font-extrabold text-pavo-800">PAVO</div>
          <div className="text-[10px] text-slate-500">Portal Aspirasi Warga</div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 text-sm font-medium ${
                  isActive ? 'bg-pavo-700 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <img src="/img/profil.png" alt="Profil" className="h-8 w-8 rounded-full object-cover" />
              <div className="hidden leading-tight sm:block">
                <div className="text-xs font-bold">{profile?.name ?? 'Warga'}</div>
                <div className="text-[10px] text-slate-500">
                  {isStaff ? <Link to="/admin" className="text-pavo-700">Buka panel admin</Link> : profile?.dusun ? `Warga ${profile.dusun}` : 'Warga'}
                </div>
              </div>
              <button onClick={logout} className="btn-outline !px-3 !py-1.5 text-xs">Keluar</button>
            </div>
          ) : (
            <Link to="/masuk" className="btn-outline hidden sm:inline-flex">Masuk</Link>
          )}
          <Link to="/lapor" className="btn-primary">Buat Pengaduan</Link>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-pavo-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-4">
        <div>
          <Landmark className="h-6 w-6 text-pavo-700" />
          <p className="mt-3 text-slate-600">
            Sistem aduan dan aspirasi warga untuk transparansi pembangunan Desa Sukamaju.
          </p>
        </div>
        <div>
          <h4 className="font-bold">Layanan Aduan & Kontak</h4>
          <ul className="mt-3 space-y-1.5 text-slate-600">
            <li>Call Center: 0812-3456-7890</li>
            <li>aduan@pavo.id</li>
            <li>Balai Desa</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold">Jam Pelayanan Balai</h4>
          <ul className="mt-3 space-y-1.5 text-slate-600">
            <li>Senin – Kamis: 08.00 – 15.00 WIB</li>
            <li>Jumat: 08.00 – 11.30 WIB</li>
            <li className="text-pavo-700">Online 24 jam</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold">Navigasi Cepat</h4>
          <ul className="mt-3 space-y-1.5 text-slate-600">
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/laporan">Pantau Laporan</Link></li>
            <li><Link to="/tentang">Tentang Kami</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © 2026 Pavo · Hak Cipta Dilindungi Undang-Undang
      </div>
    </footer>
  )
}

export default function Layout() {
  return (
    <>
      <Navbar />
      <main><Outlet /></main>
      <Footer />
    </>
  )
}