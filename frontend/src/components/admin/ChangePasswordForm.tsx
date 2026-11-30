import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { authService } from '../../services/auth.service'
import { friendlyErrorKey } from '../../lib/friendlyError'

/** Change your own password: current one, the new one twice. */
export default function ChangePasswordForm({ onDone }: { onDone?: () => void }) {
  const { t } = useTranslation('admin')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [message, setMessage] = useState({ ok: false, text: '' })
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (next.length < 8) return setMessage({ ok: false, text: t('account.tooShort') })
    if (next !== again) return setMessage({ ok: false, text: t('account.mismatch') })
    setBusy(true)
    try {
      await authService.changePassword(current, next)
      setCurrent(''); setNext(''); setAgain('')
      setMessage({ ok: true, text: t('account.saved') })
      onDone?.()
    } catch (err) {
      setMessage({ ok: false, text: t(friendlyErrorKey(err)) })
    } finally {
      setBusy(false)
    }
  }

  const row = (id: string, label: string, value: string, set: (v: string) => void, auto: string) =>
    PasswordRow({ id, label, value, auto, onChange: (v) => { set(v); setMessage({ ok: false, text: '' }) } })

  return (
    <form onSubmit={submit}>
      {row('cp-current', t('account.current'), current, setCurrent, 'current-password')}
      {row('cp-new', t('account.new'), next, setNext, 'new-password')}
      {row('cp-repeat', t('account.repeat'), again, setAgain, 'new-password')}
      {message.text && <p role="status" className={message.ok ? 'a-ok' : 'a-error'}>{message.text}</p>}
      <div className="a-dialog-actions">
        <button type="submit" className="a-btn a-btn-primary" disabled={busy}>{t('account.save')}</button>
      </div>
    </form>
  )
}

function PasswordRow({ id, label, value, auto, onChange }: {
  id: string; label: string; value: string; auto: string; onChange: (v: string) => void
}) {
  return (
    <div className="a-field">
      <label htmlFor={id} className="a-label">{label}</label>
      <input id={id} type="password" autoComplete={auto} className="a-input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
