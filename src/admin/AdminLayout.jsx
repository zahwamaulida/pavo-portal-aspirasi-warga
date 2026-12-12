import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  AlertTriangle, Bell, ChevronDown, ChevronRight, Database, Landmark, LayoutGrid,
  LogOut, Menu, MessagesSquare, Settings, User, X,
} from 'lucide-react'
import { useAuth } from '../lib/AuthContext'

const main = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutGrid, end: true },
  { to: '/admin/pengaduan', label: 'Pengaduan Masalah', icon: AlertTriangle },
  { to: '/admin/aspirasi', label: 'Aspirasi & Usulan Warga', icon: MessagesSquare },
]

const master = [
  { to: '/admin/pengguna', label: 'Manajemen Pengguna' },
  { to: '/admin/petugas', label: 'Manajemen Petugas' },
  { to: '/admin/kategori', label: 'Manajemen Kategori' },
  { to: '/admin/wilayah', label: 'Manajemen Wilayah' },
  { to: '/admin/jabatan', label: 'Manajemen Jabatan' },
]

const itemClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive ? 'bg-pavo-700 text-white' : 'text-slate-700 hover:bg-slate-100'
  }`

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const d = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const t = now.toLocaleTimeString('id-ID')
  return (
    <div className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
      {d} {t}
    </div>
  )
}

function Sidebar({ onNavigate }) {
  const nav = useNavigate()
  const { signOut } = useAuth()
  const [open, setOpen] = useState(true)
  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white p-4">
      <Link to="/admin" className="flex items-center gap-3 px-1 pb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pavo-700 text-white">
          <Landmark className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="font-extrabold text-pavo-800">PAVO</div>
          <div className="text-[10px] text-slate-500">Portal Desa Sukamaju</div>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto" onClick={onNavigate}>
        <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Menu Utama</div>
        {main.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={itemClass}>
            <Icon className="h-4 w-4" /> {label}
          </NavLink>
        ))}

        <div className="px-3 pb-1 pt-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Konfigurasi Sistem</div>
        <button
          onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
          className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          <span className="flex items-center gap-3"><Database className="h-4 w-4" /> Master Data</span>
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        {open && (
          <div className="ml-3 space-y-1 border-l border-slate-200 pl-2">
            {master.map((m) => (
              <NavLink key={m.to} to={m.to} className={itemClass}>{m.label}</NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="space-y-1 border-t border-slate-200 pt-3" onClick={onNavigate}>
        <NavLink to="/admin/pengaturan" className={itemClass}>
          <Settings className="h-4 w-4" /> Pengaturan Sistem
        </NavLink>
        <button
          onClick={async () => { await signOut(); nav('/admin/masuk') }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" /> Keluar / Logout
        </button>
      </div>
    </aside>
  )
}

export default function AdminLayout() {
  const { profile } = useAuth()
  const [mobile, setMobile] = useState(false)
  return (
    <div className="flex h-screen bg-slate-50">
      <div className="hidden lg:block"><Sidebar /></div>

      {mobile && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <Sidebar onNavigate={() => setMobile(false)} />
          <button className="flex-1 bg-black/40" onClick={() => setMobile(false)} aria-label="Tutup menu">
            <X className="m-4 h-6 w-6 text-white" />
          </button>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setMobile(true)} aria-label="Buka menu">
              <Menu className="h-5 w-5" />
            </button>
            <Clock />
          </div>
          <div className="flex items-center gap-5">
            <button className="relative" aria-label="Notifikasi">
              <Bell className="h-5 w-5 text-amber-700" />
              <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">3</span>
            </button>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
              <div className="hidden text-right leading-tight sm:block">
                <div className="text-sm font-bold">{profile?.name}</div>
                <div className="text-[11px] text-slate-500">{profile?.role === 'admin' ? 'Administrator' : 'Petugas'}</div>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pavo-700 text-white">
                <User className="h-4 w-4" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>

        <footer className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 lg:px-8">
          <span>Panel Administrator PAVO • Pemerintah Desa Sukamaju</span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Pelayanan Berjalan Normal
          </span>
        </footer>
      </div>
    </div>
  )
}