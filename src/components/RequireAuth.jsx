import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

// <RequireAuth> = harus login, <RequireAuth staff> = harus petugas/admin
export default function RequireAuth({ staff = false, children }) {
  const { user, profile, loading, isStaff } = useAuth()
  const loc = useLocation()

  if (loading || (user && !profile)) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Memuat...</div>
  }
  if (!user) return <Navigate to={staff ? '/admin/masuk' : '/masuk'} state={{ from: loc.pathname }} replace />
  if (staff && !isStaff) return <Navigate to="/" replace />
  return children
}
