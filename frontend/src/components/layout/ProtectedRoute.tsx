import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--color-primary-950)' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-accent-700 border-t-accent-400 rounded-full animate-spin"
            style={{ borderColor: 'rgba(124,58,237,0.3)', borderTopColor: 'var(--color-accent-400)' }} />
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Inapakia...</p>
        </div>
      </div>
    )
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />
}
