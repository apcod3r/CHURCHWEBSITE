import { useState } from 'react'
import { Radio, Play, Clock, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, {
  FormField, TextInput, Toggle, BilingualRow, StatusBadge, ImageUpload, MediaFileUpload,
} from '../../../components/admin/AdminModal'
import { useSermons, useCreateSermon } from '../../../hooks/useContent'

const EMPTY = {
  title_sw: '', title_en: '', preacher: '', date: '',
  duration: '', video_url: '', audio_url: '', thumbnail: '',
  series_sw: '', series_en: '', scripture: '', featured: false, published: true,
}

export default function MediaAdmin() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ ...EMPTY })
  const { data, isLoading, isError } = useSermons({ per_page: 50, include_drafts: true })
  const create = useCreateSermon()

  const items: any[] = (data?.items ?? []).filter((s: any) =>
    !search || s.title_sw?.toLowerCase().includes(search.toLowerCase())
  )

  const f = (k: keyof typeof form) => (v: string | boolean) => setForm(p => ({ ...p, [k]: v }))

  function openCreate() { setForm({ ...EMPTY }); setOpen(true) }

  async function handleSubmit() {
    if (!form.title_sw || !form.date) return toast.error('Kichwa na tarehe vinahitajika')
    try {
      await create.mutateAsync(form)
      toast.success('Mahubiri yameongezwa.')
      setOpen(false)
    } catch { toast.error('Hitilafu imetokea.') }
  }

  return (
    <>
      <AdminShell
        title="Media – Mahubiri na Sauti"
        addLabel="Ongeza Mahubiri"
        onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        search={{ value: search, onChange: setSearch, placeholder: 'Tafuta mahubiri...' }}
        emptyIcon={<Radio size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage="Hakuna mahubiri bado"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: any, i: number) => (
            <motion.div key={item.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card-base overflow-hidden group"
            >
              {/* Thumbnail */}
              <div className="relative h-36 bg-card-gradient flex items-center justify-center overflow-hidden">
                {item.thumbnail
                  ? <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                  : <Play size={32} style={{ color: 'var(--color-accent-400)' }} />
                }
                {item.duration && (
                  <div className="absolute bottom-2 right-2 glass rounded-lg px-2 py-0.5 text-xs text-white flex items-center gap-1">
                    <Clock size={10} /> {item.duration}
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-white font-semibold text-sm leading-snug flex-1">
                    {item.title_sw}
                  </h3>
                  <StatusBadge value={!!item.published} trueLabel="Live" falseLabel="Rasimu" />
                </div>
                <p className="text-xs mb-1" style={{ color: 'var(--color-accent-400)' }}>{item.preacher}</p>
                {item.scripture && (
                  <p className="text-xs flex items-center gap-1" style={{ color: 'var(--color-muted)' }}>
                    <BookOpen size={10} /> {item.scripture}
                  </p>
                )}
                <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                  {item.date ? new Date(item.date).toLocaleDateString('sw-TZ') : ''}
                </p>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/[0.06]">
                  {item.video_url && <a href={item.video_url} target="_blank" rel="noopener noreferrer"
                    className="text-xs" style={{ color: 'var(--color-accent-400)' }}>▶ Video</a>}
                  {item.audio_url && <a href={item.audio_url} target="_blank" rel="noopener noreferrer"
                    className="text-xs" style={{ color: 'var(--color-gold-400)' }}>🎵 Sauti</a>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title="Ongeza Mahubiri Mapya"
        onSubmit={handleSubmit} submitting={create.isPending} wide>

        <BilingualRow labelSw="Kichwa (SW) *" labelEn="Title (EN) *"
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')} placeholder="Kichwa cha mahubiri" />

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Mhubiri">
            <TextInput value={form.preacher} onChange={f('preacher') as (v: string) => void} placeholder="Jina la mhubiri" />
          </FormField>
          <FormField label="Tarehe *">
            <TextInput value={form.date} onChange={f('date') as (v: string) => void} type="date" />
          </FormField>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <FormField label="Muda (e.g. 45:30)">
            <TextInput value={form.duration} onChange={f('duration') as (v: string) => void} placeholder="45:30" />
          </FormField>
          <FormField label="Andiko la Biblia">
            <TextInput value={form.scripture} onChange={f('scripture') as (v: string) => void} placeholder="Yohana 3:16" />
          </FormField>
        </div>

        <BilingualRow labelSw="Mfululizo (SW)" labelEn="Series (EN)"
          sw={form.series_sw} en={form.series_en}
          onSwChange={f('series_sw')} onEnChange={f('series_en')} placeholder="Mfululizo wa Imani" />

        <FormField label="URL ya Video (YouTube / Facebook / au pakia moja kwa moja)">
          <TextInput value={form.video_url} onChange={f('video_url') as (v: string) => void} placeholder="https://youtube.com/..." />
        </FormField>
        <MediaFileUpload
          accept="video/*"
          label="Au pakia video (MP4 · max 200 MB)"
          onUploaded={(url) => f('video_url')(url)}
        />

        <FormField label="URL ya Sauti (Audio)">
          <TextInput value={form.audio_url} onChange={f('audio_url') as (v: string) => void} placeholder="https://..." />
        </FormField>
        <MediaFileUpload
          accept="audio/*"
          label="Au pakia faili la sauti (MP3 · max 50 MB)"
          onUploaded={(url) => f('audio_url')(url)}
        />

        <ImageUpload
          label="Picha Ndogo (Thumbnail)"
          value={form.thumbnail}
          onChange={f('thumbnail') as (v: string) => void}
          hint="JPG, PNG · 16:9 inayopendekezwa"
        />

        <div className="flex gap-6">
          <Toggle value={form.featured} onChange={f('featured') as (v: boolean) => void} label="Mahubiri Maarufu" />
          <Toggle value={form.published} onChange={f('published') as (v: boolean) => void} label="Chapisha" />
        </div>
      </AdminModal>
    </>
  )
}
