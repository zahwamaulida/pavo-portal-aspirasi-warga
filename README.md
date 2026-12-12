# PAVO - Portal Aspirasi Warga Desa

React + Vite + Tailwind (frontend) dengan **Supabase** (database PostgreSQL, Auth, Storage) sebagai backend.

## Setup

1. Buat project di https://supabase.com
2. **SQL Editor** -> New query -> tempel isi `supabase/schema.sql` -> Run
   (membuat tabel, aturan keamanan RLS, bucket foto, dan data contoh)
3. **Authentication -> Providers -> Email**: matikan **Confirm email**
   (warga mendaftar memakai NIK, yang diubah menjadi email sintetis `NIK@warga.pavo.local`, jadi tidak bisa dikonfirmasi lewat email)
4. Salin `.env.example` menjadi `.env.local`, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`
   (Project Settings -> API; pakai anon/publishable key, jangan pernah service_role)
5. Buat admin pertama: Authentication -> Users -> Add user (centang auto confirm), lalu jalankan di SQL Editor:
   ```sql
   update public.profiles set role = 'admin', verified = true, name = 'Nama Anda'
   where id = (select id from auth.users where email = 'admin@contoh.com');
   ```
6. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
   Warga: http://localhost:5173 - Admin: http://localhost:5173/admin/masuk

## Peran
| Peran | Hak |
|---|---|
| warga | daftar, login, buat laporan + foto, lihat laporan publik |
| petugas | semua di atas + verifikasi laporan/NIK, ubah status & progres, unggah dokumentasi, lihat dashboard |
| admin | semua di atas + kelola data master (petugas, kategori, wilayah, jabatan), ubah role/aktif |

Hak akses dijaga di database (Row Level Security), bukan hanya di tampilan.
Untuk menjadikan akun lain petugas: `update public.profiles set role = 'petugas' where nik = '...';`

## Struktur
- `supabase/schema.sql` - skema, RLS, trigger, view publik, fungsi statistik, storage, seed
- `src/lib/` - client Supabase, AuthContext, API (`api.js`), hook `useAsync`
- `src/components/RequireAuth.jsx` - penjaga route (warga / staf)
