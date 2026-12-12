export const adminUser = { name: 'Tri Handoko', role: 'Sekretaris Desa' }

export const kpis = [
  { label: 'Total Pengaduan', value: '1.428', unit: '', tone: 'slate', icon: 'inbox', chip: '+12.4%', chipTone: 'green', note: 'Tren stabil vs bln lalu' },
  { label: 'Perlu Verifikasi Segera', value: '14', unit: 'Tiket', tone: 'amber', icon: 'bell', chip: 'SLA < 24 Jam', chipTone: 'amber', note: '4 Prioritas Mendesak' },
  { label: 'Sedang Dikerjakan', value: '34', unit: 'Proyek', tone: 'blue', icon: 'users', chip: 'Dalam Pengerjaan', chipTone: 'blue', note: '8 Tim PUPR/Kesra' },
  { label: 'Selesai Dituntaskan', value: '1.380', unit: '', tone: 'green', icon: 'check', chip: '96.6% Tuntas', chipTone: 'green', note: 'Kepuasan 4.8/5' },
  { label: 'Rata-rata Durasi SLA', value: '2.3', unit: 'Hari', tone: 'slate', icon: 'timer', chip: '↓ 18%', chipTone: 'green', note: 'Target SOP ≤ 3.0 Hari' },
]

export const trend = [
  { m: 'Mei', in: 184, done: 165 },
  { m: 'Jun', in: 210, done: 190 },
  { m: 'Jul', in: 230, done: 215 },
  { m: 'Agu', in: 255, done: 232 },
  { m: 'Sep', in: 280, done: 262 },
  { m: 'Okt', in: 312, done: 292 },
]

export const categories = [
  { name: 'Infrastruktur & Jalan', pct: 42, n: 598, color: '#264032' },
  { name: 'Lingkungan & Kebersihan', pct: 28, n: 399, color: '#fb923c' },
  { name: 'Penerangan & Fasum', pct: 18, n: 257, color: '#1d4ed8' },
  { name: 'Administrasi & Layanan', pct: 12, n: 174, color: '#9bd5b5' },
]

export const tickets = [
  { id: 'SD-2024-1082', date: '21 Okt, 08:30 WIB', name: 'Joko Santoso', area: 'Dusun Krajan, RW 02', phone: '0812-3456-7890', category: 'Infrastruktur', photos: 2, title: 'Amblasnya Aspal Jalan Poros Desa', desc: 'Aspal retak sedalam 40cm pasca hujan lebat, membahayakan warga melintas.', status: 'Pengerjaan (55%)' },
  { id: 'SD-2024-1085', date: '21 Okt, 09:12 WIB', name: 'Ibu Sumiati', area: 'Dusun Mawar, RT 03', phone: '0857-1234-5678', category: 'Infrastruktur', photos: 1, title: 'Pohon Randu Tumbang Menimpa Kabel PLN', desc: 'Dahan patah akibat angin, kabel menjuntai rendah & jalan tertutup.', status: 'Menunggu Verifikasi' },
  { id: 'SD-2024-1081', date: '20 Okt, 19:40 WIB', name: 'Bu Siti Aminah', area: 'Dusun Krajan, RW 01', phone: '0821-9988-7766', category: 'Penerangan', photos: 1, title: 'Lampu Jalan Poros Padam 4 Titik', desc: 'Jalan depan lapangan gelap gulita setiap malam, rawan kecelakaan.', status: 'Disposisi Terbit' },
  { id: 'SD-2024-1078', date: '19 Okt, 14:15 WIB', name: 'Karang Taruna RW 04', area: 'Dusun Sukamaju', phone: '0813-1122-3344', category: 'Kebersihan', photos: 2, title: 'Tumpukan Pembuangan Sampah Liar Bantaran Sungai', desc: 'Warga luar membuang sampah limbah plastik, bau tak sedap.', status: 'Pengerjaan (80%)' },
  { id: 'SD-2024-1069', date: '15 Okt, 11:20 WIB', name: 'Ahmad Dani', area: 'Dusun Krajan, RW 02', phone: '0877-1122-3377', category: 'Infrastruktur', photos: 0, title: 'Saluran Air Baru Depan Musholla', desc: 'Pemasangan buis beton 5 meter telah rampung bersama swadaya warga.', status: 'Selesai & Arsip' },
]

// Data contoh aspirasi (karangan sendiri, ganti dengan data asli)
export const aspirations = [
  { id: 'ASP-2024-0214', date: '21 Okt, 10:05 WIB', name: 'Budi Hartono', area: 'Dusun Krajan, RW 03', phone: '0812-7788-1100', category: 'Ekonomi', photos: 0, title: 'Pelatihan Digital Marketing UMKM Keripik Singkong', desc: 'Usulan pelatihan pemasaran online untuk pelaku UMKM desa.', status: 'Menunggu Verifikasi' },
  { id: 'ASP-2024-0210', date: '20 Okt, 16:20 WIB', name: 'Kelompok Tani Makmur', area: 'Dusun Mawar', phone: '0813-5566-9900', category: 'Pertanian', photos: 1, title: 'Pengadaan Pompa Air untuk Irigasi Sawah', desc: 'Debit air saluran irigasi menurun saat kemarau, butuh pompa bersama.', status: 'Disposisi Terbit' },
  { id: 'ASP-2024-0205', date: '18 Okt, 09:45 WIB', name: 'Ibu Rina', area: 'Dusun Sukamaju, RW 04', phone: '0821-3344-5566', category: 'Lingkungan', photos: 2, title: 'Pengadaan Bank Sampah Terpadu RW 02', desc: 'Warga mengusulkan unit pemilahan dan pengolahan kompos di tingkat RW.', status: 'Pengerjaan (30%)' },
  { id: 'ASP-2024-0198', date: '14 Okt, 13:10 WIB', name: 'Pak Haryono', area: 'Dusun Krajan, RW 01', phone: '0857-9900-1122', category: 'Pendidikan', photos: 0, title: 'Perpustakaan Desa Keliling untuk Anak', desc: 'Ide kegiatan membaca akhir pekan di balai dusun.', status: 'Selesai & Arsip' },
  { id: 'ASP-2024-0190', date: '12 Okt, 08:00 WIB', name: 'Karang Taruna RW 02', area: 'Dusun Krajan', phone: '0877-4455-6677', category: 'Olahraga', photos: 1, title: 'Renovasi Lapangan Voli Dusun', desc: 'Lantai lapangan retak dan jaring rusak, perlu perbaikan.', status: 'Menunggu Verifikasi' },
]

export const users = [
  { nik: 'NIK-350712-0892', date: '21 Okt, 08:30 WIB', name: 'Joko Santoso', area: 'Dusun Krajan, RW 02', phone: '0812-3456-7890', status: 'Terverifikasi (100%)' },
  { nik: 'NIK-350712-1085', date: '21 Okt, 09:12 WIB', name: 'Ibu Sumiati', area: 'Dusun Mawar, RT 03', phone: '0857-1234-5678', status: 'Menunggu Verifikasi' },
  { nik: 'NIK-350712-1081', date: '20 Okt, 19:40 WIB', name: 'Bu Siti Aminah', area: 'Dusun Krajan, RW 01', phone: '0821-9988-7766', status: 'Disposisi Terbit' },
  { nik: 'NIK-350712-1078', date: '19 Okt, 14:15 WIB', name: 'Karang Taruna RW 04', area: 'Dusun Sukamaju', phone: '0813-1122-3344', status: 'Pengerjaan (80%)' },
  { nik: 'NIK-350712-1069', date: '15 Okt, 11:20 WIB', name: 'Ahmad Dani', area: 'Dusun Krajan, RW 02', phone: '0877-1122-3377', status: 'Selesai & Arsip' },
]

export function statusTone(status) {
  if (status.startsWith('Pengerjaan')) return 'bg-blue-50 text-blue-700 ring-blue-200'
  if (status.startsWith('Menunggu')) return 'bg-amber-50 text-amber-700 ring-amber-200'
  if (status.startsWith('Disposisi')) return 'bg-sky-50 text-sky-700 ring-sky-200'
  if (status.startsWith('Terverifikasi')) return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
  if (status.startsWith('Nonaktif')) return 'bg-red-50 text-red-700 ring-red-200'
  return 'bg-slate-100 text-slate-600 ring-slate-200'
}