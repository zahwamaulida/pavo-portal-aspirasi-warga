-- =====================================================================
-- PAVO - Skema database Supabase (PostgreSQL)
-- Cara pakai: Supabase Dashboard -> SQL Editor -> New query -> paste -> Run
-- Aman dijalankan ulang di project kosong. Untuk project yang sudah terisi,
-- hapus dulu tabel lama (lihat bagian RESET di bawah, sengaja dikomentari).
-- =====================================================================

-- RESET (opsional, hapus komentar jika ingin mengulang dari nol)
-- drop view if exists public.public_ticket_events, public.public_ticket_photos, public.public_tickets;
-- drop table if exists public.ticket_events, public.ticket_photos, public.tickets,
--   public.officers, public.positions, public.regions, public.categories, public.profiles cascade;
-- drop sequence if exists public.ticket_seq;

-- ---------------------------------------------------------------------
-- 1. PROFIL PENGGUNA (1 baris per akun auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nik        text unique,
  name       text not null,
  phone      text,
  dusun      text,
  rt         text,
  role       text not null default 'warga' check (role in ('warga', 'petugas', 'admin')),
  verified   boolean not null default false,   -- NIK sudah diverifikasi petugas
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- Fungsi bantu hak akses (security definer agar tidak rekursif dengan RLS)
create or replace function public.current_role_name()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role_name() in ('petugas', 'admin'), false)
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role_name() = 'admin', false)
$$;

-- Buat profil otomatis saat akun baru terdaftar (data dari signUp options.data)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nik, name, phone, dusun, rt)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'nik', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), new.email, 'Pengguna'),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'dusun', ''),
    nullif(new.raw_user_meta_data ->> 'rt', '')
  );
  return new;   -- role selalu 'warga': tidak pernah dibaca dari metadata klien
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cegah warga menaikkan role / mengubah status verifikasi sendiri
create or replace function public.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;   -- SQL Editor / service role
  if not public.is_admin() and (new.role <> old.role or new.active <> old.active) then
    raise exception 'Hanya admin yang boleh mengubah role atau status aktif';
  end if;
  if not public.is_staff() and (new.verified <> old.verified or new.nik is distinct from old.nik) then
    raise exception 'Hanya petugas yang boleh mengubah verifikasi atau NIK';
  end if;
  return new;
end $$;

create trigger profiles_protect
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

alter table public.profiles enable row level security;

create policy "profil: lihat sendiri atau staf" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_staff());
create policy "profil: ubah sendiri" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profil: staf ubah" on public.profiles
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- Login boleh memakai NIK / WhatsApp / Email. Fungsi ini hanya mengembalikan
-- email auth yang cocok, lalu klien memanggil signInWithPassword(email, sandi).
create or replace function public.resolve_login(identifier text)
returns text language sql stable security definer set search_path = public, auth as $$
  select u.email
  from auth.users u
  left join public.profiles p on p.id = u.id
  where lower(u.email) = lower(trim(identifier))
     or p.nik = trim(identifier)
     or (
       length(regexp_replace(identifier, '\D', '', 'g')) >= 8
       and regexp_replace(coalesce(p.phone, ''), '\D', '', 'g') = regexp_replace(identifier, '\D', '', 'g')
     )
  limit 1
$$;
grant execute on function public.resolve_login(text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. DATA MASTER (dikelola admin)
-- Nama kolom sengaja sama dengan key di UI agar CrudPage bisa generik.
-- ---------------------------------------------------------------------
create table public.categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  team text,
  sla text,
  status text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  created_at timestamptz not null default now()
);

create table public.regions (
  id bigint generated always as identity primary key,
  name text not null unique,
  head text,
  rw int,
  rt int,
  status text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  created_at timestamptz not null default now()
);

create table public.positions (
  id bigint generated always as identity primary key,
  name text not null unique,
  access text,
  "count" int not null default 0,
  status text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  created_at timestamptz not null default now()
);

create table public.officers (
  id bigint generated always as identity primary key,
  name text not null,
  role text,
  area text,
  phone text,
  status text not null default 'Aktif' check (status in ('Aktif', 'Nonaktif')),
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.regions    enable row level security;
alter table public.positions  enable row level security;
alter table public.officers   enable row level security;

-- Kategori & wilayah dibaca publik (dipakai form daftar & form lapor)
create policy "kategori: baca semua" on public.categories for select to anon, authenticated using (true);
create policy "wilayah: baca semua"  on public.regions    for select to anon, authenticated using (true);
create policy "jabatan: baca staf"   on public.positions  for select to authenticated using (public.is_staff());
create policy "petugas: baca staf"   on public.officers   for select to authenticated using (public.is_staff());

create policy "kategori: admin tulis" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "wilayah: admin tulis"  on public.regions    for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "jabatan: admin tulis"  on public.positions  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "petugas: admin tulis"  on public.officers   for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 3. PENGADUAN & ASPIRASI
-- status: menunggu -> disposisi -> dikerjakan (progress 0-100) -> selesai | ditolak
-- ---------------------------------------------------------------------
create sequence public.ticket_seq;

create table public.tickets (
  id              bigint generated always as identity primary key,
  code            text unique,
  type            text not null check (type in ('aduan', 'aspirasi')),
  user_id         uuid references auth.users(id) on delete set null,
  reporter_name   text,
  reporter_phone  text,
  area            text,
  category        text not null,
  title           text not null check (char_length(title) between 5 and 150),
  description     text not null check (char_length(description) >= 10),
  location        text,
  incident_date   date,
  is_anonymous    boolean not null default false,
  status          text not null default 'menunggu'
                  check (status in ('menunggu', 'disposisi', 'dikerjakan', 'selesai', 'ditolak')),
  progress        int not null default 0 check (progress between 0 and 100),
  official_response text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index tickets_status_idx  on public.tickets (status);
create index tickets_created_idx on public.tickets (created_at desc);
create index tickets_user_idx    on public.tickets (user_id);

create table public.ticket_photos (
  id         bigint generated always as identity primary key,
  ticket_id  bigint not null references public.tickets(id) on delete cascade,
  path       text not null,      -- path di bucket report-photos (atau /img/... untuk data contoh)
  kind       text not null default 'laporan' check (kind in ('laporan', 'sebelum', 'sesudah', 'progres')),
  created_at timestamptz not null default now()
);
create index ticket_photos_ticket_idx on public.ticket_photos (ticket_id);

create table public.ticket_events (
  id         bigint generated always as identity primary key,
  ticket_id  bigint not null references public.tickets(id) on delete cascade,
  status     text not null,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index ticket_events_ticket_idx on public.ticket_events (ticket_id);

-- Sebelum insert: buat kode tiket, isi data pelapor dari profil, paksa nilai aman untuk warga
create or replace function public.tickets_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  new.code := coalesce(new.code,
    case new.type when 'aspirasi' then 'ASP' else 'SD' end
    || '-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.ticket_seq')::text, 4, '0'));

  if new.user_id is not null then
    select * into p from public.profiles where id = new.user_id;
    if found then
      new.reporter_name  := coalesce(new.reporter_name, p.name);
      new.reporter_phone := coalesce(new.reporter_phone, p.phone);
      new.area           := coalesce(new.area, concat_ws(', ', p.dusun, case when p.rt is not null then 'RT ' || p.rt end));
    end if;
  end if;

  -- warga tidak boleh menentukan status sendiri (auth.uid() null = SQL Editor, dipakai untuk seed)
  if auth.uid() is not null and not public.is_staff() then
    new.status := 'menunggu';
    new.progress := 0;
    new.official_response := null;
    new.user_id := auth.uid();
  end if;
  return new;
end $$;

create trigger tickets_before_insert
  before insert on public.tickets
  for each row execute function public.tickets_before_insert();

create or replace function public.tickets_before_update()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.status = 'selesai' then new.progress := 100; end if;
  if new.status in ('menunggu', 'disposisi', 'ditolak') and new.status <> old.status then new.progress := 0; end if;
  return new;
end $$;

create trigger tickets_before_update
  before update on public.tickets
  for each row execute function public.tickets_before_update();

-- Catat riwayat status otomatis (dipakai untuk timeline & hitung SLA)
create or replace function public.tickets_log_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.ticket_events (ticket_id, status, created_by) values (new.id, new.status, auth.uid());
  end if;
  return new;
end $$;

create trigger tickets_log_event
  after insert or update of status on public.tickets
  for each row execute function public.tickets_log_event();

alter table public.tickets       enable row level security;
alter table public.ticket_photos enable row level security;
alter table public.ticket_events enable row level security;

create policy "tiket: lihat milik sendiri atau staf" on public.tickets
  for select to authenticated using (user_id = auth.uid() or public.is_staff());
create policy "tiket: warga membuat" on public.tickets
  for insert to authenticated with check (public.is_staff() or user_id = auth.uid());
create policy "tiket: staf ubah" on public.tickets
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "tiket: admin hapus" on public.tickets
  for delete to authenticated using (public.is_admin());

create policy "foto: lihat milik sendiri atau staf" on public.ticket_photos
  for select to authenticated using (
    public.is_staff() or exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid()));
create policy "foto: unggah" on public.ticket_photos
  for insert to authenticated with check (
    public.is_staff() or (kind = 'laporan' and exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid())));
create policy "foto: staf hapus" on public.ticket_photos
  for delete to authenticated using (public.is_staff());

create policy "riwayat: lihat milik sendiri atau staf" on public.ticket_events
  for select to authenticated using (
    public.is_staff() or exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = auth.uid()));

-- ---------------------------------------------------------------------
-- 4. VIEW PUBLIK (portal warga: tanpa NIK / nomor HP; nama bisa disamarkan)
-- Sengaja dijalankan dengan hak pemilik view agar anon bisa membaca kolom aman saja.
-- ---------------------------------------------------------------------
create view public.public_tickets as
select t.id, t.code, t.type, t.title, t.description, t.category, t.location,
       t.status, t.progress, t.official_response, t.created_at,
       case when t.is_anonymous then 'Warga (dirahasiakan)' else coalesce(t.reporter_name, 'Warga') end as reporter,
       (select p.path from public.ticket_photos p
         where p.ticket_id = t.id and p.kind = 'laporan' order by p.id limit 1) as cover_path
from public.tickets t;

create view public.public_ticket_photos as
select p.id, p.ticket_id, p.path, p.kind, p.created_at from public.ticket_photos p;

create view public.public_ticket_events as
select e.id, e.ticket_id, e.status, e.created_at from public.ticket_events e;

grant select on public.public_tickets, public.public_ticket_photos, public.public_ticket_events to anon, authenticated;

-- Statistik beranda (publik)
create or replace function public.public_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'total',     count(*) filter (where type = 'aduan'),
    'diproses',  count(*) filter (where type = 'aduan' and status in ('disposisi', 'dikerjakan')),
    'selesai',   count(*) filter (where type = 'aduan' and status = 'selesai'),
    'aspirasi',  count(*) filter (where type = 'aspirasi')
  ) from public.tickets
$$;
grant execute on function public.public_stats() to anon, authenticated;

-- Statistik dashboard admin (hanya staf)
create or replace function public.dashboard_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_staff() then raise exception 'Akses ditolak'; end if;

  select jsonb_build_object(
    'total',    (select count(*) from tickets),
    'menunggu', (select count(*) from tickets where status = 'menunggu'),
    'diproses', (select count(*) from tickets where status in ('disposisi', 'dikerjakan')),
    'selesai',  (select count(*) from tickets where status = 'selesai'),
    'avg_days', (select round(avg(extract(epoch from (e.created_at - t.created_at)) / 86400)::numeric, 1)
                   from tickets t join ticket_events e on e.ticket_id = t.id and e.status = 'selesai'),
    'trend', (
      select coalesce(jsonb_agg(jsonb_build_object('month', to_char(m, 'YYYY-MM-DD'), 'in', i, 'done', d) order by m), '[]'::jsonb)
      from (
        select m,
               (select count(*) from tickets t where date_trunc('month', t.created_at) = m) as i,
               (select count(*) from ticket_events e where e.status = 'selesai' and date_trunc('month', e.created_at) = m) as d
        from generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') as m
      ) s),
    'categories', (
      select coalesce(jsonb_agg(jsonb_build_object('name', category, 'n', n) order by n desc), '[]'::jsonb)
      from (select category, count(*) n from tickets group by category) c),
    'top_area', (
      select jsonb_build_object('name', area, 'n', n)
      from (select area, count(*) n from tickets
             where area is not null and status in ('menunggu', 'disposisi', 'dikerjakan')
             group by area order by n desc limit 1) a)
  ) into result;
  return result;
end $$;
grant execute on function public.dashboard_stats() to authenticated;

-- ---------------------------------------------------------------------
-- 5. STORAGE FOTO LAPORAN
-- Bucket publik (foto laporan memang tampil di portal). Batas 5 MB, hanya gambar.
-- Warga hanya boleh unggah ke folder miliknya: <user_id>/...
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "foto laporan: unggah" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'report-photos'
              and (public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text));
create policy "foto laporan: staf hapus" on storage.objects
  for delete to authenticated
  using (bucket_id = 'report-photos' and public.is_staff());

-- ---------------------------------------------------------------------
-- 6. DATA AWAL (master) + CONTOH TIKET (boleh dihapus)
-- ---------------------------------------------------------------------
insert into public.categories (name, team, sla) values
  ('Infrastruktur & Jalan',   'PUPR',      '3 Hari'),
  ('Lingkungan & Kebersihan', 'Kesra',     '2 Hari'),
  ('Penerangan & Fasum',      'PUPR',      '3 Hari'),
  ('Administrasi & Layanan',  'Pelayanan', '1 Hari'),
  ('Ekonomi & UMKM',          'Kesra',     '7 Hari');

insert into public.regions (name, head, rw, rt) values
  ('Dusun Krajan',   'Pak Sutrisno', 3, 9),
  ('Dusun Sukamaju', 'Pak Wahyudi',  2, 6),
  ('Dusun Mawar',    'Bu Lestari',   2, 5);

insert into public.positions (name, access, "count") values
  ('Kepala Desa',      'Super Admin',        1),
  ('Sekretaris Desa',  'Super Admin',        1),
  ('Kaur Perencanaan', 'Verifikator',        2),
  ('Admin Pelayanan',  'Verifikator',        2),
  ('Petugas Lapangan', 'Pelaksana Lapangan', 8);

insert into public.officers (name, role, area, phone, status) values
  ('H. Rahmat Hidayat, S.Sos', 'Kepala Desa',      'Seluruh Desa',   '0812-3456-0001', 'Aktif'),
  ('Siti Rahmah, S.AP',        'Sekretaris Desa',  'Seluruh Desa',   '0812-3456-0002', 'Aktif'),
  ('Agus Santoso, S.T',        'Kaur Perencanaan', 'Dusun Krajan',   '0812-3456-0003', 'Aktif'),
  ('Budi Prasetyo',            'Admin Pelayanan',  'Balai Desa',     '0812-3456-0004', 'Aktif'),
  ('Hadi Wijaya',              'Petugas Lapangan', 'Dusun Sukamaju', '0812-3456-0005', 'Nonaktif');

-- Contoh tiket (tanpa akun pelapor). Hapus blok ini bila tidak diperlukan.
insert into public.tickets (type, reporter_name, reporter_phone, area, category, title, description, location, status, progress, official_response) values
  ('aduan', 'Joko Santoso', '0812-3456-7890', 'Dusun Krajan, RW 02', 'Infrastruktur & Jalan',
   'Amblasnya Aspal Jalan Poros Desa', 'Aspal retak dan ambles sedalam 40 cm pasca hujan lebat, membahayakan warga yang melintas.',
   'Dusun Krajan RW 02', 'dikerjakan', 55, 'Tim pembangunan desa sudah meninjau lokasi. Material dan perbaikan segera dikerjakan.'),
  ('aduan', 'Ibu Sumiati', '0857-1234-5678', 'Dusun Mawar, RT 03', 'Infrastruktur & Jalan',
   'Pohon Randu Tumbang Menimpa Kabel PLN', 'Dahan patah akibat angin, kabel menjuntai rendah dan jalan tertutup.',
   'Dusun Mawar RT 03', 'menunggu', 0, null),
  ('aduan', 'Bu Siti Aminah', '0821-9988-7766', 'Dusun Krajan, RW 01', 'Penerangan & Fasum',
   'Lampu Jalan Poros Padam 4 Titik', 'Jalan depan lapangan gelap gulita setiap malam, rawan kecelakaan.',
   'Dusun Krajan RW 01', 'disposisi', 0, null),
  ('aduan', 'Ahmad Dani', '0877-1122-3377', 'Dusun Krajan, RW 02', 'Infrastruktur & Jalan',
   'Saluran Air Baru Depan Musholla', 'Pemasangan buis beton 5 meter telah rampung bersama swadaya warga.',
   'Dusun Krajan RW 02', 'selesai', 100, 'Terima kasih atas swadaya warga. Pekerjaan telah dicek dan dinyatakan selesai.'),
  ('aspirasi', 'Ibu Rina', '0821-3344-5566', 'Dusun Sukamaju, RW 04', 'Lingkungan & Kebersihan',
   'Pengadaan Bank Sampah Terpadu RW 02', 'Warga mengusulkan unit pemilahan dan pengolahan kompos di tingkat RW.',
   'Dusun Sukamaju RW 02', 'dikerjakan', 30, null),
  ('aspirasi', 'Budi Hartono', '0812-7788-1100', 'Dusun Krajan, RW 03', 'Ekonomi & UMKM',
   'Pelatihan Digital Marketing UMKM Keripik Singkong', 'Usulan pelatihan pemasaran online untuk pelaku UMKM desa.',
   'Balai Desa', 'selesai', 100, 'Pelatihan telah dilaksanakan dan dokumentasinya dipublikasikan.');

insert into public.ticket_photos (ticket_id, path, kind)
select id, '/img/jalan-malam.png', 'laporan' from public.tickets where title like 'Lampu Jalan Poros%';
insert into public.ticket_photos (ticket_id, path, kind)
select id, '/img/kompos.png', 'laporan' from public.tickets where title like 'Pengadaan Bank Sampah%';
insert into public.ticket_photos (ticket_id, path, kind)
select id, '/img/workshop.png', 'laporan' from public.tickets where title like 'Pelatihan Digital%';

-- ---------------------------------------------------------------------
-- 7. MEMBUAT AKUN ADMIN PERTAMA
-- a) Authentication -> Users -> Add user (isi email + sandi, centang auto confirm)
-- b) Jalankan (ganti emailnya):
--    update public.profiles set role = 'admin', verified = true, name = 'Nama Anda'
--    where id = (select id from auth.users where email = 'admin@contoh.com');
-- Login admin memakai email tersebut di /admin/masuk.
-- ---------------------------------------------------------------------
