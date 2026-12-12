import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import SubmitReport from './pages/SubmitReport'
import Reports from './pages/Reports'
import ReportDetail from './pages/ReportDetail'
import About from './pages/About'
import Documentation from './pages/Documentation'

import AdminLayout from './admin/AdminLayout'
import AdminLogin from './admin/AdminLogin'
import Dashboard from './admin/Dashboard'
import TicketPage from './admin/TicketPage'
import Users from './admin/Users'
import { Petugas, Kategori, Wilayah, Jabatan } from './admin/MasterPages'
import Pengaturan from './admin/Pengaturan'
import RequireAuth from './components/RequireAuth'

export default function App() {
  return (
    <Routes>
      {/* Warga */}
      <Route path="/masuk" element={<Login />} />
      <Route path="/daftar" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/lapor" element={<RequireAuth><SubmitReport /></RequireAuth>} />
        <Route path="/laporan" element={<Reports />} />
        <Route path="/laporan/:id" element={<ReportDetail />} />
        <Route path="/dokumentasi/:id" element={<Documentation />} />
        <Route path="/tentang" element={<About />} />
      </Route>

      {/* Admin */}
      <Route path="/admin/masuk" element={<AdminLogin />} />
      <Route path="/admin" element={<RequireAuth staff><AdminLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route
          path="pengaduan"
          element={
            <TicketPage
              title="Manajemen Pengaduan Warga"
              subtitle="Kelola verifikasi, penugasan tim lapangan, dan pantau status tindak lanjut aduan."
              createLabel="Buat Pengaduan"
              type="aduan"
            />
          }
        />
        <Route
          path="aspirasi"
          element={
            <TicketPage
              title="Manajemen Aspirasi & Usulan Warga"
              subtitle="Kelola verifikasi, kaji usulan, dan pantau tindak lanjut aspirasi warga."
              createLabel="Buat Aspirasi"
              type="aspirasi"
            />
          }
        />
        <Route path="pengguna" element={<Users />} />
        <Route path="petugas" element={<Petugas />} />
        <Route path="kategori" element={<Kategori />} />
        <Route path="wilayah" element={<Wilayah />} />
        <Route path="jabatan" element={<Jabatan />} />
        <Route path="pengaturan" element={<Pengaturan />} />
      </Route>
    </Routes>
  )
}