import { useState } from 'react'
import { BookOpen, Clock, User } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput, Toggle, BilingualRow, RowActions, StatusBadge,
} from '../../../components/admin/AdminModal'
import { usePrograms, useCreateProgram, useUpdateProgram } from '../../../hooks/useContent'

const EMPTY = {
  title_sw: '', title_en: '', description_sw: '', description_en: '',
  schedule_sw: '', schedule_en: '', leader: '', category: 'kanisa',
  featured: false, published: true, image: '',
}

const PROG_CATS = [
  { value: 'kanisa', label: 'Kanisa' },
  { value: 'vijana', label: 'Vijana (JUWATA)' },
  { value: 'wanawake', label: 'Wanawake (UMKV)' },
  { value: 'watoto', label: 'Watoto' },
  { value: 'jamii', label: 'Jamii na Maendeleo' },
]

const CAT_COLORS: Record<string, string> = {
  kanisa: 'var(--color-accent-500)',
  vijana: '#7c3aed',
  wanawake: '#ec4899',
  watoto: 'var(--color-gold-500)',
  jamii: '#10b981',
}

export default function ProgramsAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY })

  const { data, isLoading, isError } = usePrograms({ per_page: 50 })
  const create = useCreateProgram()
  const update = useUpdateProgram(editId ?? 0)

  const items: any[] = (data?.items ?? []).filter((p: any) =>
    !search || p.title_sw?.toLowerCase().includes(search.toLowerCase())
  )

  const f = (k: keyof typeof form) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: any) {
    setEditId(item.id)
    setForm({
      title_sw: item.title_sw ?? '', title_en: item.title_en ?? '',
      description_sw: item.description_sw ?? '', description_en: item.description_en ?? '',
      schedule_sw: item.schedule_sw ?? '', schedule_en: item.schedule_en ?? '',
      leader: item.leader ?? '', category: item.category ?? 'kanisa',
      featured: item.featured ?? false, published: item.published ?? true, image: item.image ?? '',
    })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.title_sw) return toast.error('Jina la programu linahitajika')
    try {
      editId ? await update.mutateAsync(form) : await create.mutateAsync(form)
      toast.success(editId ? 'Programu imesasishwa.' : 'Programu imeongezwa.')
      setOpen(false)
    } catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Programu na Miradi"
        addLabel="Ongeza Programu"
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta programu...' }}
        emptyIcon={<BookOpen size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna programu bado"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: any, i: number) => {
            const color = CAT_COLORS[item.category] ?? 'var(--color-accent-500)'
            return (
              <motion.div key={item.id}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card-base overflow-hidden"
              >
                <div className="h-2 w-full" style={{ backgroundColor: color }} />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <span className="tag capitalize text-[11px]">{item.category}</span>
                    <StatusBadge value={!!item.published} trueLabel="Live" falseLabel="Rasimu" />
                  </div>
                  <h3 className="text-white font-semibold mb-1 truncate" style={{ fontFamily: 'var(--font-display)' }}>
                    {item.title_sw}
                  </h3>
                  <p className="text-xs mb-4 line-clamp-2" style={{ color: 'var(--color-muted)' }}>
                    {item.description_sw}
                  </p>
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                      <Clock size={11} style={{ color }} /> {item.schedule_sw}
                    </div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                      <User size={11} style={{ color }} /> {item.leader}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-white/[0.06]">
                    <RowActions onEdit={() => openEdit(item)} onDelete={() => toast('Tumia ContentEditor kufuta')} />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? 'Hariri Programu' : 'Ongeza Programu Mpya'}
        onSubmit={handleSubmit} submitting={create.isPending || update.isPending} wide>

        <BilingualRow labelSw="Jina (SW) *" labelEn="Name (EN) *"
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')} placeholder="Jina la programu" />

        <BilingualRow labelSw="Maelezo (SW)" labelEn="Description (EN)"
          sw={form.description_sw} en={form.description_en}
          onSwChange={f('description_sw')} onEnChange={f('description_en')} placeholder="Maelezo..." area rows={3} />

        <BilingualRow labelSw="Ratiba (SW)" labelEn="Schedule (EN)"
          sw={form.schedule_sw} en={form.schedule_en}
          onSwChange={f('schedule_sw')} onEnChange={f('schedule_en')} placeholder="Kila Jumapili 9:00 AM" />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Kiongozi">
            <TextInput value={form.leader} onChange={f('leader') as (v: string) => void} placeholder="Jina la kiongozi" />
          </FormField>
          <FormField label="Kategoria">
            <SelectInput value={form.category} onChange={f('category') as (v: string) => void} options={PROG_CATS} />
          </FormField>
        </div>

        <FormField label="Picha (URL)">
          <TextInput value={form.image} onChange={f('image') as (v: string) => void} placeholder="https://..." />
        </FormField>

        <div className="flex gap-6">
          <Toggle value={form.featured} onChange={f('featured') as (v: boolean) => void} label="Programu Maarufu" />
          <Toggle value={form.published} onChange={f('published') as (v: boolean) => void} label="Chapisha" />
        </div>
      </AdminModal>
    </>
  )
}
