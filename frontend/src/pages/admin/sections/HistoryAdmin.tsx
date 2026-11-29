import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Landmark } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput, Toggle, BilingualRow, RowActions, ImageUpload,
} from '../../../components/admin/AdminModal'
import { useHistory, useCreateHistory, useUpdateHistory, useDeleteHistory } from '../../../hooks/useContent'

const KINDS = ['founding', 'growth', 'leadership', 'achievement'] as const
const KIND_COLORS: Record<string, string> = {
  founding: 'var(--color-gold-500)',
  growth: 'var(--color-accent-500)',
  leadership: 'var(--color-crimson-500)',
  achievement: '#10b981',
}

const EMPTY = {
  year: '', kind: 'growth', title_sw: '', title_en: '', description_sw: '', description_en: '',
  image: '', sort_order: 0, published: false,
}
type Form = typeof EMPTY
type Entry = Record<string, unknown> & { id: number; year: number }

/** Search by Swahili title or year. */
function matchesSearch(query: string) {
  const q = query.toLowerCase()
  return (m: Entry) => !q || String(m.title_sw ?? '').toLowerCase().includes(q) || String(m.year).includes(q)
}

function byYear(a: Entry, b: Entry) {
  return a.year - b.year
}

/** Admin: the History page timeline. */
export default function HistoryAdmin() {
  // The admin is Swahili-only until it gets its own language switch (admin plan Task C1),
  // so its words stay Swahili even when the public site is in English.
  const { i18n } = useTranslation()
  const t = i18n.getFixedT('sw', 'admin', 'history')

  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null as number | null)
  const [form, setForm] = useState<Form>({ ...EMPTY })

  const { data, isLoading, isError } = useHistory({ includeDrafts: true })
  const create = useCreateHistory()
  const update = useUpdateHistory(editId ?? 0)
  const del = useDeleteHistory()

  const items = ((data as Entry[] | undefined) ?? [])
    .filter(matchesSearch(search))
    .sort(byYear)

  const f = <K extends keyof Form>(k: K) => (v: Form[K]) => setForm((p) => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: Entry) {
    setEditId(item.id)
    setForm({
      year: String(item.year ?? ''),
      kind: (item.kind as string) ?? 'growth',
      title_sw: (item.title_sw as string) ?? '', title_en: (item.title_en as string) ?? '',
      description_sw: (item.description_sw as string) ?? '', description_en: (item.description_en as string) ?? '',
      image: (item.image as string) ?? '',
      sort_order: (item.sort_order as number) ?? 0,
      published: !!item.published,
    })
    setOpen(true)
  }

  async function handleSubmit() {
    const year = Number(form.year)
    if (!form.year || !Number.isInteger(year) || !form.title_sw.trim()) {
      toast.error(t('needYear'))
      return
    }
    const body = { ...form, year, image: form.image || null }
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
        emptyIcon={<Landmark size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage={t('empty')}
      >
        <div className="space-y-3">
          {items.map((item, i) => {
            const kind = (item.kind as string) in KIND_COLORS ? (item.kind as string) : 'growth'
            return (
              <motion.div
                key={item.id}
                data-row
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="card-base p-4 flex items-center gap-4"
              >
                <span className="text-xl font-bold w-16 shrink-0"
                  style={{ color: KIND_COLORS[kind], fontFamily: 'var(--font-display)' }}>
                  {item.year}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-semibold truncate">{item.title_sw as string}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="tag text-[10px]">{t(`kinds.${kind}`)}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={item.published
                        ? { backgroundColor: 'rgba(16,185,129,0.15)', color: '#34d399' }
                        : { backgroundColor: 'rgba(255,255,255,0.06)', color: 'var(--color-muted)' }}>
                      {item.published ? t('visible') : t('hidden')}
                    </span>
                  </div>
                </div>
                <RowActions onEdit={() => openEdit(item)} onDelete={() => handleDelete(item.id)} />
              </motion.div>
            )
          })}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? t('editTitle') : t('newTitle')}
        onSubmit={handleSubmit} submitting={create.isPending || update.isPending} wide>

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label={t('year')} required>
            <TextInput value={form.year} onChange={f('year')} type="number" placeholder={t('yearPlaceholder')} />
          </FormField>
          <FormField label={t('kind')}>
            <SelectInput value={form.kind} onChange={f('kind')}
              options={KINDS.map((k) => ({ value: k, label: t(`kinds.${k}`) }))} />
          </FormField>
        </div>

        <BilingualRow labelSw={t('titleSw')} labelEn={t('titleEn')}
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')} placeholder={t('titlePlaceholder')} />

        <BilingualRow labelSw={t('textSw')} labelEn={t('textEn')}
          sw={form.description_sw} en={form.description_en}
          onSwChange={f('description_sw')} onEnChange={f('description_en')}
          placeholder={t('textPlaceholder')} area rows={4} />

        <ImageUpload label={t('image')} value={form.image} onChange={f('image')} />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label={t('order')}>
            <TextInput value={String(form.sort_order)} onChange={(v) => f('sort_order')(Number(v) || 0)}
              type="number" placeholder="0" />
          </FormField>
        </div>

        <Toggle value={form.published} onChange={f('published')} label={t('published')} />
      </AdminModal>
    </>
  )
}
