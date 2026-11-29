import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Users, Heart, Star, Music, Shield, Globe } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput, Toggle, BilingualRow, RowActions, ImageUpload,
} from '../../../components/admin/AdminModal'
import {
  useDepartments, useCreateDepartment, useUpdateDepartment, useDeleteDepartment,
} from '../../../hooks/useContent'

// The icons the public Departments page (Idara) knows how to draw.
const ICONS = { Users, Heart, Star, Music, Shield, Globe }
type IconName = keyof typeof ICONS
const ICON_NAMES = Object.keys(ICONS) as IconName[]

const EMPTY = {
  name_sw: '', name_en: '', description_sw: '', description_en: '', leader: '',
  contact_email: '', icon: 'Users', color: '#7c3aed', image: '', leader_image: '', is_active: true,
}
type Form = typeof EMPTY
type Dept = { [key: string]: unknown; id: number }

function matchesSearch(query: string) {
  const q = query.toLowerCase()
  return (d: Dept) => !q || String(d.name_sw ?? '').toLowerCase().includes(q)
}

/** Admin: church departments shown on the public Idara page. */
export default function DepartmentsAdmin() {
  // Swahili-only like the rest of the admin until it gets its own language switch.
  const { i18n } = useTranslation()
  const t = i18n.getFixedT('sw', 'admin', 'departments')

  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null as number | null)
  const [form, setForm] = useState({ ...EMPTY } as Form)

  const { data, isLoading, isError } = useDepartments({ includeDrafts: true })
  const create = useCreateDepartment()
  const update = useUpdateDepartment(editId ?? 0)
  const del = useDeleteDepartment()

  const items = ((data as Dept[] | undefined) ?? []).filter(matchesSearch(search))
  const f = (k: keyof Form) => (v: string | boolean) => setForm((p) => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: Dept) {
    setEditId(item.id)
    const next = { ...EMPTY }
    for (const k of Object.keys(EMPTY) as (keyof Form)[]) {
      const v = item[k]
      if (v !== null && v !== undefined) (next as Record<string, unknown>)[k] = v
    }
    setForm(next)
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name_sw.trim() || !form.leader.trim()) {
      toast.error(t('needName'))
      return
    }
    const body = {
      ...form,
      contact_email: form.contact_email || null,
      image: form.image || null,
      leader_image: form.leader_image || null,
    }
    try {
      if (editId) await update.mutateAsync(body)
      else await create.mutateAsync(body)
      toast.success(editId ? t('updated') : t('created'))
      setOpen(false)
    } catch {
      toast.error(t('error'))
    }
  }

  async function handleDelete(id: number) {
    if (!confirm(t('confirmDelete'))) return
    try { await del.mutateAsync(id); toast.success(t('deleted')) }
    catch { toast.error(t('error')) }
  }

  return (
    <>
      <AdminShell
        title={t('title')}
        addLabel={t('add')}
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: t('search') }}
        emptyIcon={<Users size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage={t('empty')}
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, i) => {
            const Icon = ICONS[item.icon as IconName] ?? Users
            const color = (item.color as string) || '#7c3aed'
            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }} className="card-base p-5">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: color + '22' }}>
                    <Icon size={22} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-semibold truncate">{item.name_sw as string}</div>
                    <div className="text-sm truncate" style={{ color: 'var(--color-muted)' }}>{item.leader as string}</div>
                    <span className="inline-block text-xs px-2 py-0.5 rounded-full mt-1"
                      style={item.is_active
                        ? { backgroundColor: 'rgba(16,185,129,0.15)', color: '#34d399' }
                        : { backgroundColor: 'rgba(255,255,255,0.06)', color: 'var(--color-muted)' }}>
                      {item.is_active ? t('visible') : t('hidden')}
                    </span>
                  </div>
                </div>
                <div className="flex justify-end pt-3 border-t border-white/[0.06]">
                  <RowActions onEdit={() => openEdit(item)} onDelete={() => handleDelete(item.id)} />
                </div>
              </motion.div>
            )
          })}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? t('editTitle') : t('newTitle')}
        onSubmit={handleSubmit} submitting={create.isPending || update.isPending} wide>

        <BilingualRow labelSw={t('nameSw')} labelEn={t('nameEn')}
          sw={form.name_sw} en={form.name_en}
          onSwChange={f('name_sw')} onEnChange={f('name_en')} placeholder={t('namePlaceholder')} />

        <BilingualRow labelSw={t('textSw')} labelEn={t('textEn')}
          sw={form.description_sw} en={form.description_en}
          onSwChange={f('description_sw')} onEnChange={f('description_en')}
          placeholder={t('textPlaceholder')} area rows={4} />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label={t('leader')} required>
            <TextInput value={form.leader} onChange={f('leader')} placeholder={t('leaderPlaceholder')} />
          </FormField>
          <FormField label={t('email')}>
            <TextInput value={form.contact_email} onChange={f('contact_email')} type="email" placeholder={t('emailPlaceholder')} />
          </FormField>
          <FormField label={t('icon')}>
            <SelectInput value={form.icon} onChange={f('icon')}
              options={ICON_NAMES.map((k) => ({ value: k, label: t(`icons.${k}`) }))} />
          </FormField>
          <FormField label={t('color')}>
            <input type="color" value={form.color} onChange={(e) => f('color')(e.target.value)}
              className="w-full h-11 rounded-xl cursor-pointer bg-transparent" />
          </FormField>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <ImageUpload label={t('image')} value={form.image} onChange={f('image')} />
          <ImageUpload label={t('leaderImage')} value={form.leader_image} onChange={f('leader_image')} />
        </div>

        <Toggle value={form.is_active} onChange={f('is_active')} label={t('visibleSwitch')} />
      </AdminModal>
    </>
  )
}
