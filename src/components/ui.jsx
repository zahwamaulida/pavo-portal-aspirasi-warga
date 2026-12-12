import { HelpCircle } from 'lucide-react'

const statusStyle = {
  'Menunggu Verifikasi': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Sedang Dikerjakan': 'bg-blue-50 text-blue-700 ring-blue-200',
  Selesai: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Ditolak: 'bg-red-50 text-red-700 ring-red-200',
}

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${statusStyle[status]}`}>
      {status}
    </span>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

export function ConfirmModal({ open, title, text, confirmLabel, onCancel, onConfirm }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
        <HelpCircle className="mx-auto h-14 w-14 text-orange-400" strokeWidth={1.5} />
        <h2 className="mt-4 text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-slate-600">{text}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={onCancel} className="btn-outline px-6">Batal</button>
          <button onClick={onConfirm} className="btn-primary px-6">{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

export function Placeholder({ className = '', label = 'Foto' }) {
  // Ganti dengan <img src="..." /> saat aset foto sudah ada
  return (
    <div className={`flex items-center justify-center bg-pavo-100 text-xs text-pavo-600 ${className}`}>
      {label}
    </div>
  )
}