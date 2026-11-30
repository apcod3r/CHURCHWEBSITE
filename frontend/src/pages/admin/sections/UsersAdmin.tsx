import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import ListPage from '../../../components/admin/ui/ListPage'
import FormModal from '../../../components/admin/ui/FormModal'
import ConfirmDialog from '../../../components/admin/ui/ConfirmDialog'
import Field from '../../../components/admin/ui/Field'
import { TextInput } from '../../../components/admin/ui/inputs'
import { useAuth } from '../../../contexts/AuthContext'
import { usersService } from '../../../services/content.service'
import { friendlyErrorKey } from '../../../lib/friendlyError'

type User = { id: number; name: string; email: string; role: string; is_active: boolean; last_login: string | null }

function roleKey(role: string) {
  return role === 'editor' || role === 'viewer' ? 'roles.media' : 'roles.head'
}

/** Admin, Users: plain role choices, a new password for someone who forgot theirs, removal. */
export default function UsersAdmin() {
  const { t, i18n } = useTranslation('admin')
  const { user: me } = useAuth()
  const qc = useQueryClient()
  const { data, isLoading, error } = useQuery({ queryKey: ['users'], queryFn: usersService.list })
  const users: User[] = Array.isArray(data) ? data : (data as { items?: User[] } | undefined)?.items ?? []
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [resetFor, setResetFor] = useState(null as User | null)
  const [removing, setRemoving] = useState(null as User | null)
  const [notice, setNotice] = useState(null as string | null)
  const q = search.trim().toLowerCase()
  const shown = users.filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  const refresh = () => qc.invalidateQueries({ queryKey: ['users'] })
  const when = (d: string | null) => d
    ? t('users.lastLogin', { date: new Date(d).toLocaleDateString(i18n.language === 'en' ? 'en-GB' : 'sw-KE', { dateStyle: 'medium' }) })
    : t('users.never')

  async function remove() {
    const u = removing
    setRemoving(null)
    if (!u) return
    try { await usersService.remove(u.id); await refresh() } catch (err) { setNotice(t(friendlyErrorKey(err))) }
  }

  return (
    <>
      <ListPage titleKey="users.title" helpKey="users.help" addLabelKey="users.add" onAdd={() => setAdding(true)}
        search={search} onSearch={setSearch} isLoading={isLoading} error={error} isEmpty={shown.length === 0}>
        {shown.map((u) => (
          <div key={u.id} className="a-row">
            <div className="a-row-main">
              <div className="a-row-title">{u.name} {u.id === me?.id && <span className="a-optional">{t('users.you')}</span>}</div>
              <div className="a-row-meta">{u.email} · {t(roleKey(u.role))} · {when(u.last_login)}</div>
            </div>
            <div className="a-row-actions">
              <button type="button" className="a-btn" onClick={() => setResetFor(u)}>{t('users.reset')}</button>
              {u.id !== me?.id && (
                <button type="button" className="a-btn a-btn-danger" onClick={() => setRemoving(u)}>{t('ui.remove')}</button>
              )}
            </div>
          </div>
        ))}
      </ListPage>
      {notice && <p className="a-card a-notice" role="status">{notice}</p>}

      {adding && (
        <FormModal open title={t('users.newTitle')} onClose={() => setAdding(false)}>
          <AddUserForm canAddHead={me?.role === 'super_admin'} onDone={async () => { setAdding(false); setNotice(t('users.created')); await refresh() }} />
        </FormModal>
      )}
      {resetFor && (
        <FormModal open title={t('users.resetTitle', { name: resetFor.name })} onClose={() => setResetFor(null)}>
          <ResetPasswordForm user={resetFor} onDone={() => { setResetFor(null); setNotice(t('users.resetDone')) }} />
        </FormModal>
      )}
      <ConfirmDialog open={!!removing} title={t('users.confirmTitle', { name: removing?.name ?? '' })} body={t('users.confirmBody')}
        confirmLabel={t('users.confirmYes')} cancelLabel={t('common.cancel')} onConfirm={remove} onCancel={() => setRemoving(null)} tone="danger" />
    </>
  )
}

function AddUserForm({ canAddHead, onDone }: { canAddHead: boolean; onDone: () => void }) {
  const { t } = useTranslation('admin')
  const [v, setV] = useState({ name: '', email: '', password: '', role: 'editor' })
  const [error, setError] = useState(null as string | null)
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof v) => (x: string) => setV((p) => ({ ...p, [k]: x }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!v.name.trim() || !v.email.trim() || !v.password) return setError(t('users.needAll'))
    if (v.password.length < 8) return setError(t('users.tooShort'))
    setBusy(true)
    try { await usersService.create(v); onDone() } catch (err) { setError(t(friendlyErrorKey(err))) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit}>
      <Field id="u-name" label={t('users.name')}><TextInput id="u-name" value={v.name} onChange={set('name')} /></Field>
      <Field id="u-email" label={t('users.email')}><TextInput id="u-email" type="email" value={v.email} onChange={set('email')} /></Field>
      <Field id="u-password" label={t('users.password')} help={t('users.passwordHelp')}>
        <TextInput id="u-password" type="password" autoComplete="new-password" value={v.password} onChange={set('password')} />
      </Field>
      <fieldset className="a-fieldset">
        <legend className="a-label">{t('users.role')}</legend>
        <label className="a-radio"><input type="radio" name="role" checked={v.role === 'editor'} onChange={() => set('role')('editor')} /><span>{t('roles.media')}</span></label>
        {canAddHead && (
          <label className="a-radio"><input type="radio" name="role" checked={v.role === 'admin'} onChange={() => set('role')('admin')} /><span>{t('roles.head')}</span></label>
        )}
      </fieldset>
      {error && <p className="a-error" role="alert">{error}</p>}
      <div className="a-dialog-actions"><button type="submit" className="a-btn a-btn-primary" disabled={busy}>{t('common.save')}</button></div>
    </form>
  )
}

function ResetPasswordForm({ user, onDone }: { user: User; onDone: () => void }) {
  const { t } = useTranslation('admin')
  const [pw, setPw] = useState('')
  const [error, setError] = useState(null as string | null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (pw.length < 8) return setError(t('users.tooShort'))
    try { await usersService.setPassword(user.id, pw); onDone() } catch (err) { setError(t(friendlyErrorKey(err))) }
  }

  return (
    <form onSubmit={submit}>
      <Field id="u-reset" label={t('users.newPassword')}>
        <TextInput id="u-reset" type="password" autoComplete="new-password" value={pw} onChange={setPw} />
      </Field>
      {error && <p className="a-error" role="alert">{error}</p>}
      <div className="a-dialog-actions"><button type="submit" className="a-btn a-btn-primary">{t('common.save')}</button></div>
    </form>
  )
}
