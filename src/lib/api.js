import { supabase } from './supabase'

// ---------- format & label ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const monthName = (i) => MONTHS[i]

export function fmtDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
export function fmtDateTime(iso) {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${hh}:${mm} WIB`
}
export const fmtNum = (n) => Number(n ?? 0).toLocaleString('id-ID')

// Label status untuk portal warga (cocok dengan <StatusBadge>)
export function publicStatus(s) {
  return { menunggu: 'Menunggu Verifikasi', disposisi: 'Sedang Dikerjakan', dikerjakan: 'Sedang Dikerjakan', selesai: 'Selesai', ditolak: 'Ditolak' }[s] ?? s
}
// Label status untuk panel admin (cocok dengan statusTone())
export function adminStatus(s, progress = 0) {
  if (s === 'dikerjakan') return `Pengerjaan (${progress}%)`
  return { menunggu: 'Menunggu Verifikasi', disposisi: 'Disposisi Terbit', selesai: 'Selesai & Arsip', ditolak: 'Ditolak' }[s] ?? s
}

export function photoUrl(path) {
  if (!path) return null
  if (path.startsWith('/') || path.startsWith('http')) return path
  return supabase.storage.from('report-photos').getPublicUrl(path).data.publicUrl
}

const must = ({ data, error }) => { if (error) throw error; return data }

// ---------- portal warga ----------
const toPublic = (r) => ({
  id: String(r.id),
  code: `#${r.code}`,
  type: r.type,
  title: r.title,
  category: r.category,
  location: r.location,
  date: fmtDate(r.created_at),
  status: publicStatus(r.status),
  rawStatus: r.status,
  progress: r.progress,
  reporter: r.reporter,
  desc: r.description,
  response: r.official_response,
  img: photoUrl(r.cover_path),
})

export async function listPublicReports({ limit } = {}) {
  let q = supabase.from('public_tickets').select('*').order('created_at', { ascending: false })
  if (limit) q = q.limit(limit)
  return must(await q).map(toPublic)
}

export async function getPublicReport(id) {
  const [t, photos, events] = await Promise.all([
    supabase.from('public_tickets').select('*').eq('id', id).maybeSingle(),
    supabase.from('public_ticket_photos').select('*').eq('ticket_id', id).order('id'),
    supabase.from('public_ticket_events').select('*').eq('ticket_id', id).order('created_at'),
  ])
  const row = must(t)
  if (!row) return null
  return {
    ...toPublic(row),
    photos: must(photos).map((p) => ({ ...p, url: photoUrl(p.path) })),
    events: must(events),
  }
}

// Timeline 4 langkah untuk halaman detail
export function buildTimeline(rawStatus, events = []) {
  const at = (...statuses) => {
    const e = events.find((x) => statuses.includes(x.status))
    return e ? fmtDate(e.created_at) : null
  }
  const rank = { menunggu: 0, disposisi: 1, dikerjakan: 2, selesai: 3, ditolak: 1 }[rawStatus] ?? 0
  const steps = [
    { label: 'Laporan Diterima', date: at('menunggu') },
    { label: rawStatus === 'ditolak' ? 'Ditolak Desa' : 'Diverifikasi Desa', date: at('disposisi', 'ditolak') },
    { label: 'Sedang Dikerjakan', date: at('dikerjakan') },
    { label: 'Selesai & Dicek Warga', date: at('selesai') },
  ]
  return steps.map((s, i) => ({
    ...s,
    date: s.date ?? 'Menunggu',
    state: rawStatus === 'ditolak' && i > 1 ? 'todo' : i < rank ? 'done' : i === rank ? (rank === 3 ? 'done' : 'current') : 'todo',
  }))
}

export async function getPublicStats() {
  return must(await supabase.rpc('public_stats'))
}

export async function listCategories() {
  return must(await supabase.from('categories').select('*').eq('status', 'Aktif').order('name'))
}
export async function listRegions() {
  return must(await supabase.from('regions').select('*').eq('status', 'Aktif').order('name'))
}

// Unggah foto (maks 5 MB, hanya gambar) ke folder milik user: <uid>/<ticketId>/<random>.<ext>
export async function uploadPhotos(userId, ticketId, files, kind = 'laporan') {
  const rows = []
  for (const f of files) {
    if (!f.type.startsWith('image/')) throw new Error(`"${f.name}" bukan file gambar.`)
    if (f.size > 5 * 1024 * 1024) throw new Error(`"${f.name}" lebih dari 5 MB.`)
    const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    const path = `${userId}/${ticketId}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('report-photos').upload(path, f, { contentType: f.type })
    if (error) throw error
    rows.push({ ticket_id: ticketId, path, kind })
  }
  if (rows.length) must(await supabase.from('ticket_photos').insert(rows))
}

export async function createTicket({ userId, type, category, title, description, location, incident_date, is_anonymous }, files = []) {
  const { data, error } = await supabase
    .from('tickets')
    .insert({ user_id: userId, type, category, title, description, location, incident_date: incident_date || null, is_anonymous: !!is_anonymous })
    .select('id, code')
    .single()
  if (error) throw error
  if (files.length) {
    try { await uploadPhotos(userId, data.id, files) }
    catch (e) { e.partial = data; throw e }   // laporan sudah tersimpan, hanya foto yang gagal
  }
  return data
}

// ---------- panel admin ----------
const toAdmin = (r) => ({
  id: r.code,
  dbId: r.id,
  rawStatus: r.status,
  progress: r.progress,
  date: fmtDateTime(r.created_at),
  name: r.reporter_name ?? '-',
  area: r.area ?? '-',
  phone: r.reporter_phone ?? '-',
  category: r.category,
  photos: r.ticket_photos?.[0]?.count ?? 0,
  title: r.title,
  desc: r.description,
  response: r.official_response ?? '',
  status: adminStatus(r.status, r.progress),
})

export async function listTickets(type) {
  const data = must(
    await supabase
      .from('tickets')
      .select('*, ticket_photos(count)')
      .eq('type', type)
      .order('created_at', { ascending: false })
  )
  return data.map(toAdmin)
}

export async function updateTicket(dbId, patch) {
  must(await supabase.from('tickets').update(patch).eq('id', dbId))
}

export async function getDashboardStats() {
  return must(await supabase.rpc('dashboard_stats'))
}

// Pengguna
const toUser = (p) => ({
  id: p.id,
  nik: p.nik ?? '-',
  date: fmtDateTime(p.created_at),
  name: p.name,
  area: [p.dusun, p.rt && `RT ${p.rt}`].filter(Boolean).join(', ') || '-',
  phone: p.phone ?? '-',
  role: p.role,
  status: !p.active ? 'Nonaktif' : p.verified ? 'Terverifikasi (100%)' : 'Menunggu Verifikasi',
})
export async function listUsers() {
  return must(await supabase.from('profiles').select('*').order('created_at', { ascending: false })).map(toUser)
}
export async function verifyUser(id) {
  must(await supabase.from('profiles').update({ verified: true }).eq('id', id))
}

// Master data generik (categories | regions | positions | officers)
export const master = {
  list: async (table) => must(await supabase.from(table).select('*').order('id', { ascending: false })),
  insert: async (table, values) => must(await supabase.from(table).insert(values).select().single()),
  update: async (table, id, values) => must(await supabase.from(table).update(values).eq('id', id).select().single()),
  remove: async (table, id) => must(await supabase.from(table).delete().eq('id', id)),
}

export const errMsg = (e) => e?.message || 'Terjadi kesalahan. Coba lagi.'
