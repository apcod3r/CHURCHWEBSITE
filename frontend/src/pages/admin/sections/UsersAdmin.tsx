import { useState } from 'react'
import { Users, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput,
  AdminTable, AdminTr, AdminTd, RowActions, RoleBadge, StatusBadge,
} from '../../../components/admin/AdminModal'
import { useUsers, useCreateUser, useDeleteUser } from '../../../hooks/useContent'
import { usersService } from '../../../services/content.service'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../../contexts/AuthContext'

const EMPTY = { name: '', email: '', password: '', role: 'editor' }

const ROLES = [
  { value: 'editor', label: 'Editor – Ongeza na Hariri' },
  { value: 'admin', label: 'Admin – Wasimamizi' },
  { value: 'viewer', label: 'Viewer – Tazama Tu' },
  { value: 'super_admin', label: 'Super Admin – Mamlaka Yote' },
]

export default function UsersAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ ...EMPTY })
  const { user: me } = useAuth()
  const { i18n } = useTranslation()
  const ta = i18n.getFixedT('sw', 'admin', 'account')
  // "Set a new password" for a staff member who forgot theirs
  const [pwUser, setPwUser] = useState(null as { id: number; name: string } | null)
  const [pwValue, setPwValue] = useState('')
  const [pwBusy, setPwBusy] = useState(false)

  async function handleSetPassword() {
    if (!pwUser) return
    if (pwValue.length < 8) return toast.error(ta('tooShort'))
    setPwBusy(true)
    try {
      await usersService.setPassword(pwUser.id, pwValue)
      toast.success(ta('setSaved'))
      setPwUser(null)
      setPwValue('')
    } catch (e: any) {
      toast.error(e?.response?.status === 403 ? ta('notAllowed') : ta('error'))
    } finally {
      setPwBusy(false)
    }
  }

  const { data: users, isLoading, isError } = useUsers()
  const create = useCreateUser()
  const del = useDeleteUser()

  const items = ((users as any)?.items ?? (Array.isArray(users) ? users : [])).filter((u: any) =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const f = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }))

  async function handleSubmit() {
    if (!form.email || !form.password) return toast.error('Barua pepe na nywila vinahitajika')
    try {
      await create.mutateAsync(form)
      toast.success('Mtumiaji ameongezwa.')
      setOpen(false)
      setForm({ ...EMPTY })
    } catch (e: any) {
      toast.error(e?.response?.data?.detail ?? 'Hitilafu imetokea.')
    }
  }

  async function handleDelete(id: number, email: string) {
    if (email === me?.email) return toast.error('Huwezi kujifuta mwenyewe.')
    if (!confirm(`Futa mtumiaji ${email}?`)) return
    try { await del.mutateAsync(id); toast.success('Imefutwa.') }
    catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Wasimamizi wa Mfumo"
        addLabel="Ongeza Mtumiaji"
        onAdd={() => { setForm({ ...EMPTY }); setOpen(true) }}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta mtumiaji...' }}
        emptyIcon={<Users size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna watumiaji bado"
      >
        {/* Role legend */}
        <div className="flex flex-wrap gap-3 mb-4">
          {ROLES.map(r => (
            <div key={r.value} className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
              <RoleBadge role={r.value} />
              <span>{r.label.split('–')[1]?.trim()}</span>
            </div>
          ))}
        </div>

        <AdminTable columns={['Mtumiaji', 'Barua Pepe', 'Jukumu', 'Hali', 'Mwisho Kuingia', '']}>
          {items.map((user: any) => (
            <AdminTr key={user.id}>
              <AdminTd>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ backgroundColor: 'var(--color-accent-700)' }}>
                    {user.name?.charAt(0) ?? '?'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{user.name}</div>
                    {user.email === me?.email && (
                      <div className="text-xs flex items-center gap-1" style={{ color: 'var(--color-accent-400)' }}>
                        <ShieldCheck size={10} /> Wewe
                      </div>
                    )}
                  </div>
                </div>
              </AdminTd>
              <AdminTd>
                <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{user.email}</span>
              </AdminTd>
              <AdminTd><RoleBadge role={user.role} /></AdminTd>
              <AdminTd><StatusBadge value={!!user.is_active} trueLabel="Amilifu" falseLabel="Amezimwa" /></AdminTd>
              <AdminTd>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {user.last_login ? new Date(user.last_login).toLocaleDateString('sw-TZ') : 'Hajawahi'}
                </span>
              </AdminTd>
              <AdminTd>
                {user.email !== me?.email && (
                  <RowActions
                    onEdit={() => { setPwValue(''); setPwUser({ id: user.id, name: user.name }) }}
                    onDelete={() => handleDelete(user.id, user.email)}
                  />
                )}
              </AdminTd>
            </AdminTr>
          ))}
        </AdminTable>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title="Ongeza Mtumiaji Mpya"
        onSubmit={handleSubmit} submitting={create.isPending}>

        <FormField label="Jina Kamili">
          <TextInput value={form.name} onChange={f('name')} placeholder="Jina la mtumiaji" />
        </FormField>

        <FormField label="Barua Pepe *">
          <TextInput value={form.email} onChange={f('email')} type="email" placeholder="user@moravian-tz.or.tz" />
        </FormField>

        <FormField label="Nywila ya Kwanza *">
          <TextInput value={form.password} onChange={f('password')} type="password" placeholder="Nywila salama..." />
        </FormField>

        <FormField label="Jukumu (Role)">
          <SelectInput value={form.role} onChange={f('role')} options={ROLES} />
        </FormField>

        <p className="text-xs p-3 rounded-xl" style={{ backgroundColor: 'rgba(124,58,237,0.1)', color: 'var(--color-accent-400)' }}>
          💡 Mtumiaji ataweza kubadilisha nywila yake baada ya kuingia mara ya kwanza.
        </p>
      </AdminModal>

      <AdminModal open={!!pwUser} onClose={() => setPwUser(null)}
        title={`${ta('setFor')} ${pwUser?.name ?? ''}`}
        onSubmit={handleSetPassword} submitting={pwBusy}>
        <div>
          <label htmlFor="set-password" className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--color-muted)' }}>{ta('new')}</label>
          <input id="set-password" type="password" autoComplete="new-password" value={pwValue}
            onChange={(e) => setPwValue(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
            style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'white' }} />
        </div>
      </AdminModal>
    </>
  )
}
