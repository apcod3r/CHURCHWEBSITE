import { useState } from 'react'
import { Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput, Toggle, BilingualRow,
  AdminTable, AdminTr, AdminTd, RowActions, StatusBadge,
} from '../../../components/admin/AdminModal'
import { useEvents, useCreateEvent, useUpdateEvent, useDeleteEvent } from '../../../hooks/useContent'

const EMPTY = {
  title_sw: '', title_en: '', description_sw: '', description_en: '',
  date: '', time: '09:00', location_sw: '', location_en: '',
  category: 'ibada', featured: false, published: true, image: '',
}

const EVENT_CATS = [
  { value: 'ibada', label: 'Ibada' },
  { value: 'programu', label: 'Programu' },
  { value: 'maalum', label: 'Maalum' },
  { value: 'mkutano', label: 'Mkutano' },
]

export default function EventsAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY })

  const { data, isLoading, isError } = useEvents({ per_page: 50 })
  const create = useCreateEvent()
  const update = useUpdateEvent(editId ?? 0)
  const del = useDeleteEvent()

  const items: any[] = (data?.items ?? []).filter((n: any) =>
    !search || n.title_sw?.toLowerCase().includes(search.toLowerCase())
  )

  const f = (k: keyof typeof form) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: any) {
    setEditId(item.id)
    setForm({
      title_sw: item.title_sw ?? '', title_en: item.title_en ?? '',
      description_sw: item.description_sw ?? '', description_en: item.description_en ?? '',
      date: item.date ? String(item.date) : '', time: item.time ?? '09:00',
      location_sw: item.location_sw ?? '', location_en: item.location_en ?? '',
      category: item.category ?? 'ibada',
      featured: item.featured ?? false, published: item.published ?? true, image: item.image ?? '',
    })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.title_sw || !form.date) return toast.error('Kichwa na tarehe vinahitajika')
    try {
      editId ? await update.mutateAsync(form) : await create.mutateAsync(form)
      toast.success(editId ? 'Tukio limesasishwa.' : 'Tukio limeongezwa.')
      setOpen(false)
    } catch { toast.error('Hitilafu imetokea.') }
  }

  async function handleDelete(id: number) {
    if (!confirm('Futa tukio hili?')) return
    try { await del.mutateAsync(id); toast.success('Imefutwa.') }
    catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Matukio na Kalenda"
        addLabel="Ongeza Tukio"
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta matukio...' }}
        emptyIcon={<Calendar size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna matukio bado"
      >
        <AdminTable columns={['Tukio', 'Tarehe', 'Wakati', 'Mahali', 'Aina', 'Maarufu', '']}>
          {items.map(item => (
            <AdminTr key={String(item.id)}>
              <AdminTd>
                <div className="text-sm font-medium text-white max-w-[200px] truncate">{item.title_sw}</div>
                <div className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>{item.title_en}</div>
              </AdminTd>
              <AdminTd>
                <div className="text-sm font-semibold" style={{ color: 'var(--color-accent-400)' }}>
                  {item.date ? new Date(String(item.date)).toLocaleDateString('sw-TZ', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                </div>
              </AdminTd>
              <AdminTd><span className="text-sm text-white">{item.time}</span></AdminTd>
              <AdminTd><span className="text-sm truncate max-w-[140px] block" style={{ color: 'var(--color-muted)' }}>{item.location_sw}</span></AdminTd>
              <AdminTd><span className="tag capitalize">{item.category}</span></AdminTd>
              <AdminTd><StatusBadge value={!!item.featured} /></AdminTd>
              <AdminTd>
                <RowActions
                  onEdit={() => openEdit(item)}
                  onDelete={() => handleDelete(item.id as unknown as number)}
                />
              </AdminTd>
            </AdminTr>
          ))}
        </AdminTable>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? 'Hariri Tukio' : 'Ongeza Tukio Jipya'}
        onSubmit={handleSubmit} submitting={create.isPending || update.isPending} wide>

        <BilingualRow labelSw="Jina la Tukio (SW) *" labelEn="Event Name (EN) *"
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')} placeholder="Jina la tukio" />

        <BilingualRow labelSw="Maelezo (SW)" labelEn="Description (EN)"
          sw={form.description_sw} en={form.description_en}
          onSwChange={f('description_sw')} onEnChange={f('description_en')}
          placeholder="Maelezo ya tukio" area rows={3} />

        <div className="grid sm:grid-cols-3 gap-3">
          <FormField label="Tarehe *">
            <TextInput value={form.date} onChange={f('date') as (v: string) => void} type="date" />
          </FormField>
          <FormField label="Wakati">
            <TextInput value={form.time} onChange={f('time') as (v: string) => void} type="time" />
          </FormField>
          <FormField label="Aina">
            <SelectInput value={form.category} onChange={f('category') as (v: string) => void} options={EVENT_CATS} />
          </FormField>
        </div>

        <BilingualRow labelSw="Mahali (SW)" labelEn="Location (EN)"
          sw={form.location_sw} en={form.location_en}
          onSwChange={f('location_sw')} onEnChange={f('location_en')} placeholder="Mahali pa tukio" />

        <FormField label="Picha (URL)">
          <TextInput value={form.image} onChange={f('image') as (v: string) => void} placeholder="https://..." />
        </FormField>

        <div className="flex gap-6">
          <Toggle value={form.featured} onChange={f('featured') as (v: boolean) => void} label="Tukio Maarufu" />
          <Toggle value={form.published} onChange={f('published') as (v: boolean) => void} label="Chapisha" />
        </div>
      </AdminModal>
    </>
  )
}
