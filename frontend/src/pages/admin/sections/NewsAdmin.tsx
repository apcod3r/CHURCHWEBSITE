import { useState } from 'react'
import { Newspaper } from 'lucide-react'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput, Toggle, BilingualRow,
  AdminTable, AdminTr, AdminTd, RowActions, StatusBadge,
} from '../../../components/admin/AdminModal'
import { useNews, useCreateNews, useUpdateNews, useDeleteNews } from '../../../hooks/useContent'

const EMPTY_FORM = {
  title_sw: '', title_en: '',
  excerpt_sw: '', excerpt_en: '',
  content_sw: '', content_en: '',
  category: 'matukio', author: '',
  featured: false, published: false, image: '',
}

const CATEGORIES = [
  { value: 'matukio', label: 'Matukio' },
  { value: 'matangazo', label: 'Matangazo' },
  { value: 'miradi', label: 'Miradi' },
  { value: 'vijana', label: 'Vijana' },
  { value: 'jamii', label: 'Jamii' },
  { value: 'afya', label: 'Afya' },
  { value: 'teknolojia', label: 'Teknolojia' },
]

export default function NewsAdmin() {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })

  const { data, isLoading, isError } = useNews({ per_page: 50 })
  const createNews = useCreateNews()
  const updateNews = useUpdateNews(editId ?? 0)
  const deleteNews = useDeleteNews()

  const items: any[] = (data?.items ?? []).filter((n: any) =>
    !search || n.title_sw?.toLowerCase().includes(search.toLowerCase())
  )

  function openCreate() {
    setEditId(null)
    setForm({ ...EMPTY_FORM })
    setModalOpen(true)
  }

  function openEdit(item: any) {
    setEditId(item.id)
    setForm({
      title_sw: item.title_sw ?? '', title_en: item.title_en ?? '',
      excerpt_sw: item.excerpt_sw ?? '', excerpt_en: item.excerpt_en ?? '',
      content_sw: item.content_sw ?? '', content_en: item.content_en ?? '',
      category: item.category ?? 'matukio', author: item.author ?? '',
      featured: item.featured ?? false, published: item.published ?? false,
      image: item.image ?? '',
    })
    setModalOpen(true)
  }

  async function handleSubmit() {
    if (!form.title_sw || !form.title_en) return toast.error('Kichwa kinahitajika (SW & EN)')
    try {
      if (editId) {
        await updateNews.mutateAsync(form)
        toast.success('Habari imesasishwa.')
      } else {
        await createNews.mutateAsync(form)
        toast.success('Habari imeongezwa.')
      }
      setModalOpen(false)
    } catch {
      toast.error('Hitilafu imetokea.')
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Futa habari hii?')) return
    try {
      await deleteNews.mutateAsync(id)
      toast.success('Imefutwa.')
    } catch {
      toast.error('Hitilafu imetokea.')
    }
  }

  const f = (k: keyof typeof form) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  return (
    <>
      <AdminShell
        title="Habari na Matangazo"
        addLabel="Ongeza Habari"
        onAdd={openCreate}
        isLoading={isLoading}
        isEmpty={!isLoading && items.length === 0}
        error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta habari...' }}
        emptyIcon={<Newspaper size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna habari bado"
      >
        <AdminTable columns={['Kichwa', 'Kategoria', 'Mwandishi', 'Tarehe', 'Maarufu', 'Chapishwa', '']}>
          {items.map(item => (
            <AdminTr key={String(item.id)}>
              <AdminTd>
                <div className="text-sm font-medium text-white max-w-[220px] truncate">{item.title_sw}</div>
                <div className="text-xs truncate mt-0.5" style={{ color: 'var(--color-muted)' }}>{item.title_en}</div>
              </AdminTd>
              <AdminTd><span className="tag">{item.category}</span></AdminTd>
              <AdminTd><span className="text-sm" style={{ color: 'var(--color-muted)' }}>{item.author}</span></AdminTd>
              <AdminTd>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {item.published_at ? new Date(item.published_at).toLocaleDateString('sw-TZ') : '—'}
                </span>
              </AdminTd>
              <AdminTd><StatusBadge value={!!item.featured} trueLabel="Ndiyo" falseLabel="Hapana" /></AdminTd>
              <AdminTd><StatusBadge value={!!item.published} trueLabel="Live" falseLabel="Rasimu" /></AdminTd>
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

      <AdminModal
        open={modalOpen} onClose={() => setModalOpen(false)}
        title={editId ? 'Hariri Habari' : 'Ongeza Habari Mpya'}
        onSubmit={handleSubmit}
        submitting={createNews.isPending || updateNews.isPending}
        wide
      >
        <BilingualRow labelSw="Kichwa (SW) *" labelEn="Title (EN) *"
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')}
          placeholder="Kichwa cha habari" />

        <BilingualRow labelSw="Muhtasari (SW)" labelEn="Excerpt (EN)"
          sw={form.excerpt_sw} en={form.excerpt_en}
          onSwChange={f('excerpt_sw')} onEnChange={f('excerpt_en')}
          placeholder="Muhtasari mfupi" area rows={2} />

        <BilingualRow labelSw="Maudhui Kamili (SW)" labelEn="Full Content (EN)"
          sw={form.content_sw} en={form.content_en}
          onSwChange={f('content_sw')} onEnChange={f('content_en')}
          placeholder="Andika maudhui hapa..." area rows={5} />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Kategoria">
            <SelectInput value={form.category} onChange={f('category') as (v: string) => void}
              options={CATEGORIES} />
          </FormField>
          <FormField label="Mwandishi">
            <TextInput value={form.author} onChange={f('author') as (v: string) => void}
              placeholder="Jina la mwandishi" />
          </FormField>
        </div>

        <FormField label="Kiungo cha Picha (URL)">
          <TextInput value={form.image} onChange={f('image') as (v: string) => void}
            placeholder="https://..." />
        </FormField>

        <div className="flex gap-6">
          <Toggle value={form.featured} onChange={f('featured') as (v: boolean) => void} label="Habari Maarufu" />
          <Toggle value={form.published} onChange={f('published') as (v: boolean) => void} label="Chapisha Sasa" />
        </div>
      </AdminModal>
    </>
  )
}
