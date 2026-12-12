export const stats = [
  { label: 'Total Pengaduan', value: '1.428', note: '+12% dari bulan lalu' },
  { label: 'Sedang Diproses', value: '34', note: 'Dalam penanganan' },
  { label: 'Selesai Ditangani', value: '1.382', note: 'Tuntas' },
  { label: 'Aspirasi Terkumpul', value: '286', note: 'Dari warga' },
]

export const steps = [
  { n: 1, title: 'Tulis Laporan', desc: 'Ceritakan masalah atau ide Anda, lengkapi lokasi dan foto.' },
  { n: 2, title: 'Verifikasi Cepat', desc: 'Petugas memverifikasi laporan maksimal 1x24 jam.' },
  { n: 3, title: 'Tindak Lanjut Nyata', desc: 'Laporan diteruskan ke pihak terkait dan dikerjakan.' },
  { n: 4, title: 'Selesai & Transparan', desc: 'Foto hasil perbaikan dipublikasikan untuk warga.' },
]

// Kartu "Aspirasi & Pengaduan Terkini" di Beranda
export const featured = [
  {
    id: '1081',
    category: 'Infrastruktur',
    status: 'Sedang Dikerjakan',
    title: 'Perbaikan Penerangan Jalan RT 04 Dusun Krajan',
    desc: 'Lampu jalan di sepanjang gang mati total dan warga kesulitan melintas saat malam hari.',
    img: '/img/jalan-malam.png',
  },
  {
    id: '1080',
    category: 'Lingkungan',
    status: 'Sedang Dikerjakan',
    title: 'Pengadaan Bank Sampah Terpadu RW 02',
    desc: 'Warga mengusulkan unit pengolahan kompos dan pemilahan sampah di tingkat RW.',
    img: '/img/kompos.png',
  },
  {
    id: '1079',
    category: 'Ekonomi',
    status: 'Selesai',
    title: 'Pelatihan Digital Marketing UMKM Keripik Singkong',
    desc: 'Pembekalan pemasaran digital untuk pelaku UMKM desa agar produk menjangkau pasar lebih luas.',
    img: '/img/workshop.png',
  },
]

export const reports = [
  { id: '1082', code: '#ID-2024-1082', title: 'Ambulasnya Aspal Jalan Utama', category: 'Infrastruktur', location: 'Dusun Krajan RW 02', date: '2 Okt 2024', status: 'Menunggu Verifikasi', reporter: 'Pak Joko Santoso',
    desc: 'Sejak hujan deras bulan lalu, saluran gorong-gorong jalan utama ambles sedalam kira-kira 40 cm dan panjang 2 meter. Motor penumpang sudah dua kali terjatuh karena tidak terlihat.' },
  { id: '1081', code: '#ID-2024-1081', title: 'Perbaikan Lampu Jalan Gang Masjid', category: 'Penerangan', location: 'Dusun Sukamaju, RT 03', date: '28 Nov 2024', status: 'Sedang Dikerjakan', reporter: 'Siti Rahmah',
    desc: 'Lampu jalan di sepanjang gang menuju masjid mati total sejak tiga minggu lalu.',
    img: '/img/jalan-malam.png' },
  { id: '1080', code: '#ID-2024-1080', title: 'Tempat Sampah Umum Rusak', category: 'Lingkungan', location: 'Balai Desa Sukamaju', date: '19 Nov 2024', status: 'Ditolak', reporter: 'Agus Santoso',
    desc: 'Tempat sampah umum di depan balai desa sudah rusak dan terbuka.',
    img: '/img/kompos.png' },
  { id: '1079', code: '#ID-2024-1079', title: 'Pembersihan Tandon Pamsimas', category: 'Air Bersih', location: 'Dusun Krajan', date: '14 Nov 2024', status: 'Selesai', reporter: 'Budi Prasetyo',
    desc: 'Tandon air Pamsimas perlu dibersihkan karena air mulai keruh.' },
  { id: '1078', code: '#ID-2024-1078', title: 'Selokan Mampet Dekat Masjid', category: 'Drainase', location: 'Dusun Krajan', date: '11 Nov 2024', status: 'Selesai', reporter: 'Ibu Marlina',
    desc: 'Selokan dekat masjid mampet dan menyebabkan genangan saat hujan.' },
  { id: '1077', code: '#ID-2024-1077', title: 'Perbaikan Pagar Balai Desa', category: 'Infrastruktur', location: 'Balai Desa', date: '10 Nov 2024', status: 'Menunggu Verifikasi', reporter: 'Hadi Wijaya',
    desc: 'Pagar samping balai desa miring dan berbahaya bagi anak-anak.' },
]

export const timeline = [
  { label: 'Laporan Diterima', date: '2 Okt 2024', state: 'done' },
  { label: 'Diverifikasi Desa', date: '3 Okt 2024', state: 'done' },
  { label: 'Sedang Dikerjakan', date: '5 Okt 2024', state: 'current' },
  { label: 'Selesai & Dicek Warga', date: 'Menunggu', state: 'todo' },
]

export const team = [
  { name: 'H. Rahmat Hidayat, S.Sos', role: 'Kepala Desa', desc: 'Pemimpin pemerintahan desa dan penanggung jawab layanan aspirasi warga.', img: '/img/rahmat.png' },
  { name: 'Siti Rahmah, S.AP', role: 'Sekretaris Desa', desc: 'Mengoordinasikan administrasi dan tindak lanjut laporan warga.', img: '/img/siti.png' },
  { name: 'Agus Santoso, S.T', role: 'Kaur Perencanaan', desc: 'Menilai kebutuhan teknis dan menjadwalkan perbaikan di lapangan.', img: '/img/agus.png' },
  { name: 'Budi Prasetyo', role: 'Admin Pelayanan', desc: 'Memverifikasi laporan dan membantu warga lewat WhatsApp dan loket balai.', img: '/img/budi.png' },
]

export const faqs = [
  { q: 'Apakah identitas dan data pribadi saya aman saat melapor?', a: 'Ya. Data pribadi hanya dilihat petugas terverifikasi dan tidak dipublikasikan.' },
  { q: 'Berapa lama proses verifikasi laporan saya berlangsung?', a: 'Maksimal 1x24 jam pada hari kerja.' },
  { q: 'Apakah laporan bisa dilakukan secara rahasia untuk kendala sensitif?', a: 'Bisa. Pilih opsi rahasia pada form agar nama Anda tidak ditampilkan.' },
  { q: 'Bagaimana cara melampirkan foto jika sambungan internet pedukuhan lemah?', a: 'Gunakan jalur WhatsApp Balai Desa atau datang langsung ke kantor.' },
]