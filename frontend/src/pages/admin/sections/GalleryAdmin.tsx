import { useState } from 'react'
import { Image, Calendar } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, SelectInput, BilingualRow, RowActions, ImageUpload,
} from '../../../components/admin/AdminModal'
import { useGallery } from '../../../hooks/useContent'
import { galleryService } from '../../../services/content.service'
import { useQueryClient } from '@tanstack/react-query'

const EMPTY = {
  title_sw: '', title_en: '', description_sw: '', description_en: '',
  cover_image: '', date: '', category: 'matukio',
}

const GALLERY_CATS = [
  { value: 'matukio', label: 'Matukio' },
  { value: 'ibada', label: 'Ibada' },
  { value: 'vijana', label: 'Vijana' },
  { value: 'miradi', label: 'Miradi' },
  { value: 'sinodi', label: 'Sinodi' },
]

export default function GalleryAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState<number | null>(null)

  const { data, isLoading, isError } = useGallery({ per_page: 50, include_drafts: true })
  const qc = useQueryClient()

  const items: any[] = (data?.items ?? []).filter((a: any) =>
    !search || a.title_sw?.toLowerCase().includes(search.toLowerCase())
  )

  const f = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setOpen(true) }

  function openEdit(item: any) {
    setEditId(item.id)
    setForm({
      title_sw: item.title_sw ?? '', title_en: item.title_en ?? '',
      description_sw: item.description_sw ?? '', description_en: item.description_en ?? '',
      cover_image: item.cover_image ?? '', date: item.date ? String(item.date) : '',
      category: item.category ?? 'matukio',
    })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.title_sw) return toast.error('Jina la albamu linahitajika')
    setSaving(true)
    try {
      editId
        ? await galleryService.update(editId, form)
        : await galleryService.create({ ...form, photos: [] })
      qc.invalidateQueries({ queryKey: ['gallery'] })
      toast.success(editId ? 'Albamu imesasishwa.' : 'Albamu imeongezwa.')
      setOpen(false)
    } catch { toast.error('Hitilafu imetokea.') }
    finally { setSaving(false) }
  }

  async function handleDelete(id: number) {
    if (!confirm('Futa albamu hii? Picha zote ndani yake zitafutwa pia.')) return
    try {
      await galleryService.remove(id)
      qc.invalidateQueries({ queryKey: ['gallery'] })
      toast.success('Imefutwa.')
    } catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Galeria ya Picha"
        addLabel="Ongeza Albamu"
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta albamu...' }}
        emptyIcon={<Image size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna albamu bado"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((album: any, i: number) => (
            <motion.div key={album.id}
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
              className="card-base overflow-hidden"
            >
              {/* Cover */}
              <div
                className="relative h-44 bg-card-gradient flex items-center justify-center cursor-pointer overflow-hidden group"
                onClick={() => setExpanded(expanded === album.id ? null : album.id)}
              >
                {album.cover_image
                  ? <img src={album.cover_image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  : (
                    <div className="flex flex-col items-center gap-2">
                      <Image size={36} style={{ color: 'var(--color-accent-400)' }} />
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Hakuna picha ya jalada</span>
                    </div>
                  )
                }
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="glass rounded-lg px-3 py-1.5 text-white text-xs font-semibold">
                    {expanded === album.id ? 'Funga' : 'Tazama Picha'}
                  </span>
                </div>
                {/* Photo count badge */}
                <div className="absolute top-3 right-3 glass rounded-lg px-2 py-1 text-xs text-white">
                  {album.photos?.length ?? 0} picha
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-white font-semibold text-sm">{album.title_sw}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="tag text-[10px]">{album.category}</span>
                      {album.date && (
                        <span className="text-xs flex items-center gap-1" style={{ color: 'var(--color-muted)' }}>
                          <Calendar size={10} />
                          {new Date(album.date).toLocaleDateString('sw-TZ', { month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                  <RowActions onEdit={() => openEdit(album)} onDelete={() => handleDelete(album.id)} />
                </div>

                {/* Expanded photo strip */}
                <AnimatePresence>
                  {expanded === album.id && album.photos?.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden mt-3 pt-3 border-t border-white/[0.06]"
                    >
                      <div className="grid grid-cols-4 gap-1.5">
                        {album.photos.map((photo: any, pi: number) => (
                          <div key={pi} className="aspect-square rounded-lg overflow-hidden bg-card-gradient">
                            {photo.url && <img src={photo.url} alt="" className="w-full h-full object-cover" />}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  {expanded === album.id && (!album.photos || album.photos.length === 0) && (
                    <motion.p
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="text-xs mt-3 pt-3 border-t border-white/[0.06]"
                      style={{ color: 'var(--color-muted)' }}
                    >
                      Hakuna picha ndani ya albamu hii. Ongeza picha kupitia API au media upload.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? 'Hariri Albamu' : 'Ongeza Albamu Mpya'}
        onSubmit={handleSubmit} submitting={saving}>

        <BilingualRow labelSw="Jina la Albamu (SW) *" labelEn="Album Name (EN) *"
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')} placeholder="Jina la albamu" />

        <BilingualRow labelSw="Maelezo (SW)" labelEn="Description (EN)"
          sw={form.description_sw} en={form.description_en}
          onSwChange={f('description_sw')} onEnChange={f('description_en')} placeholder="Maelezo ya albamu" area rows={2} />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Kategoria">
            <SelectInput value={form.category} onChange={f('category')} options={GALLERY_CATS} />
          </FormField>
          <FormField label="Tarehe ya Tukio">
            <TextInput value={form.date} onChange={f('date')} type="date" />
          </FormField>
        </div>

        <ImageUpload label="Picha ya Jalada la Albamu" value={form.cover_image} onChange={f('cover_image')} hint="JPG, PNG, WEBP · max 10 MB · Inayopendekezwa: 1200×800" />
      </AdminModal>
    </>
  )
}
