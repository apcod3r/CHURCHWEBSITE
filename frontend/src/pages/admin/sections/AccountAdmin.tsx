import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyRound } from 'lucide-react'
import { authService } from '../../../services/auth.service'

const inputClass = 'w-full px-4 py-2.5 rounded-xl text-sm outline-none'
const inputStyle = { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: 'white' }

/** Admin: change your own password. */
export default function AccountAdmin() {
  // Swahili-only like the rest of the admin until it gets its own language switch.
  const { i18n } = useTranslation()
  const t = i18n.getFixedT('sw', 'admin', 'account')

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [message, setMessage] = useState({ ok: false, text: '' })
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (next.length < 8) return setMessage({ ok: false, text: t('tooShort') })
    if (next !== again) return setMessage({ ok: false, text: t('mismatch') })
    setBusy(true)
    try {
      await authService.changePassword(current, next)
      setCurrent(''); setNext(''); setAgain('')
      setMessage({ ok: true, text: t('saved') })
    } catch (err) {
      const code = (err as { response?: { data?: { detail?: { code?: string } } } })?.response?.data?.detail?.code
      setMessage({ ok: false, text: code === 'wrong_password' ? t('wrong') : t('error') })
    } finally {
      setBusy(false)
    }
  }

  const clear = () => setMessage({ ok: false, text: '' })
  const field = (id: string, label: string, value: string, set: (v: string) => void, auto: string) =>
    PasswordField({ id, label, value, auto, onChange: (v) => { set(v); clear() } })

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>{t('title')}</h1>
      <p className="text-sm mb-6" style={{ color: 'var(--color-muted)' }}>{t('intro')}</p>
      <form onSubmit={handleSubmit} className="card-base p-6 space-y-4">
        {field('current-password', t('current'), current, setCurrent, 'current-password')}
        {field('new-password', t('new'), next, setNext, 'new-password')}
        {field('repeat-password', t('repeat'), again, setAgain, 'new-password')}
        {message.text && (
          <p role="status" className="text-sm" style={{ color: message.ok ? '#34d399' : 'var(--color-crimson-400)' }}>{message.text}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
          <KeyRound size={16} />
          <span>{t('save')}</span>
        </button>
      </form>
    </div>
  )
}

function PasswordField({ id, label, value, auto, onChange }: {
  id: string; label: string; value: string; auto: string; onChange: (v: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--color-muted)' }}>
        {label}
      </label>
      <input id={id} type="password" autoComplete={auto} value={value}
        onChange={(e) => onChange(e.target.value)} className={inputClass} style={inputStyle} />
    </div>
  )
}
