import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'
import { friendlyErrorKey } from '../../lib/friendlyError'
import LanguageSwitch from '../../components/admin/LanguageSwitch'

const ADMIN_ROLES = ['super_admin', 'admin', 'editor']

/** Signing in to the admin: white, in Swahili or English, with plain error sentences. */
export default function AdminLogin() {
  const { t } = useTranslation('admin')
  const { login, isAuthenticated, user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && isAuthenticated && user && ADMIN_ROLES.includes(user.role)) navigate('/admin', { replace: true })
  }, [authLoading, isAuthenticated, user, navigate])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status
      setError(status === 401 ? t('login.wrong') : t(friendlyErrorKey(err)))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="a-root a-login">
      <div className="a-login-lang"><LanguageSwitch /></div>
      <form className="a-card a-login-card" onSubmit={handleSubmit}>
        <div className="a-brand-mark a-login-mark" aria-hidden="true">M</div>
        <h1 className="a-title">{t('login.title')}</h1>
        <p className="a-subtitle">{t('login.help')}</p>
        <div className="a-field a-login-field">
          <label htmlFor="login-email" className="a-label">{t('login.email')}</label>
          <input id="login-email" type="email" autoComplete="username" required className="a-input"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="a-field">
          <label htmlFor="login-password" className="a-label">{t('login.password')}</label>
          <input id="login-password" type={showPw ? 'text' : 'password'} autoComplete="current-password" required className="a-input"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <label className="a-check">
            <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} />
            <span>{t('login.show')}</span>
          </label>
        </div>
        {error && <p className="a-error" role="alert">{error}</p>}
        <button type="submit" className="a-btn a-btn-primary a-login-submit" disabled={submitting}>
          {submitting ? t('login.submitting') : t('login.submit')}
        </button>
        <Link to="/" className="a-login-back">{t('login.back')}</Link>
      </form>
    </div>
  )
}
