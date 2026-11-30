import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'
import FormModal from './ui/FormModal'
import ChangePasswordForm from './ChangePasswordForm'

/** Your name and role, with "Change my password" and "Sign out". */
export default function ProfileMenu() {
  const { t } = useTranslation('admin')
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  const role = user?.role === 'editor' ? t('roles.media') : t('roles.head')
  const initials = initialsOf(user?.name)

  return (
    <div className="a-profile">
      <button type="button" className="a-profile-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="a-avatar" aria-hidden="true">{initials}</span>
        <span className="a-profile-text">
          <span className="a-profile-name">{user?.name}</span>
          <span className="a-profile-role">{role}</span>
        </span>
      </button>
      {open && (
        <div className="a-menu">
          <button type="button" onClick={() => { setOpen(false); setPwOpen(true) }}>{t('nav.changePassword')}</button>
          <button type="button" onClick={() => { logout(); navigate('/admin/login') }}>{t('nav.signOut')}</button>
        </div>
      )}
      <FormModal open={pwOpen} title={t('account.title')} onClose={() => setPwOpen(false)}>
        <p className="a-help">{t('account.intro')}</p>
        <ChangePasswordForm />
      </FormModal>
    </div>
  )
}

function firstLetter(word: string) {
  return word.charAt(0)
}

function initialsOf(name: string | undefined) {
  return (name ?? '?').split(/\s+/).map(firstLetter).join('').slice(0, 2).toUpperCase()
}
