import { Navigate, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'

const ADMIN_ROLES = ['super_admin', 'admin', 'editor']

export default function ProtectedRoute() {
  const { isAuthenticated, loading, user } = useAuth()
  const { t } = useTranslation('common')

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--color-primary-950)' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-accent-700 border-t-accent-400 rounded-full animate-spin"
            style={{ borderColor: 'rgba(124,58,237,0.3)', borderTopColor: 'var(--color-accent-400)' }} />
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('common:common.loading')}</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }

  if (!user || !ADMIN_ROLES.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
