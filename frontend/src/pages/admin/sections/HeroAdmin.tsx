import { heroImages } from '../../../utils/heroImages'
import type { HeroImage } from '../../../utils/heroImages'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Save, Plus, Trash2, ChevronUp, ChevronDown, BookOpen, Image, Type } from 'lucide-react'
import AdminModal, {
  FormField, TextInput, Toggle, BilingualRow, RowActions, MediaFileUpload,
} from '../../../components/admin/AdminModal'
import {
  useHeroSettings, useUpdateHeroSettings,
  useVerses, useCreateVerse, useDeleteVerse,
} from '../../../hooks/useContent'
import { heroService } from '../../../services/content.service'
import { api } from '../../../services/api'
import { useQueryClient } from '@tanstack/react-query'

type Tab = 'content' | 'background' | 'verses'

const EMPTY_VERSE = {
  verse_sw: '', verse_en: '',
  reference_sw: '', reference_en: '',
  reflection_sw: '', reflection_en: '',
  sort_order: 0,
}

// ── Shared tab-button style ───────────────────────────────────────────────────

function TabBtn({ label, icon: Icon, active, onClick }: {
  label: string; icon: any; active: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer"
      style={{
        backgroundColor: active ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)',
        color: active ? 'var(--color-accent-300)' : 'var(--color-muted)',
        border: active ? '1px solid rgba(139,92,246,0.35)' : '1px solid transparent',
      }}
    >
      <Icon size={15} />
      {label}
    </button>
  )
}

// ── Overlay color presets ─────────────────────────────────────────────────────

const OVERLAY_PRESETS = [
  { label: 'Bluu ya Giza', color: '#020817' },
  { label: 'Nyeusi', color: '#000000' },
  { label: 'Zambarau', color: '#1e0a3c' },
  { label: 'Kijani Giza', color: '#022c22' },
]

// ── Main component ────────────────────────────────────────────────────────────

export default function HeroAdmin() {
  const [tab, setTab] = useState<Tab>('content')
  const { data: heroData, isLoading } = useHeroSettings()
  const updateHero = useUpdateHeroSettings()
  const qc = useQueryClient()

  // ── Content tab state ──────────────────────────────────────────────────────
  const [content, setContent] = useState({
    church_name_sw: '', church_name_en: '',
    tagline_sw: '', tagline_en: '',
    subtitle_sw: '', subtitle_en: '',
    btn1_label_sw: '', btn1_label_en: '', btn1_href: '',
    btn2_label_sw: '', btn2_label_en: '', btn2_href: '',
  })

  // ── Background tab state ───────────────────────────────────────────────────
  const [bg, setBg] = useState({
    bg_type: 'single',
    bg_images: [] as HeroImage[],
    bg_video_url: '',
    overlay_opacity: 0.75,
    overlay_color: '#020817',
    slider_interval: 5,
    slider_transition: 'fade',
  })

  // ── Verse tab state ────────────────────────────────────────────────────────
  const [verseModal, setVerseModal] = useState(false)
  const [editVerseId, setEditVerseId] = useState<number | null>(null)
  const [verseForm, setVerseForm] = useState({ ...EMPTY_VERSE })
  const [savingVerse, setSavingVerse] = useState(false)
  const [verseAutoRotate, setVerseAutoRotate] = useState(true)
  const [verseManualId, setVerseManualId] = useState<number | null>(null)

  const { data: versesData, isLoading: versesLoading } = useVerses({ per_page: 100 })
  const createVerse = useCreateVerse()
  const deleteVerseM = useDeleteVerse()
  const verses: any[] = (versesData as any)?.items ?? []

  // Sync state from API on load
  useEffect(() => {
    if (!heroData) return
    const d = heroData as any
    setContent({
      church_name_sw: d.church_name_sw ?? '',
      church_name_en: d.church_name_en ?? '',
      tagline_sw: d.tagline_sw ?? '',
      tagline_en: d.tagline_en ?? '',
      subtitle_sw: d.subtitle_sw ?? '',
      subtitle_en: d.subtitle_en ?? '',
      btn1_label_sw: d.btn1_label_sw ?? '',
      btn1_label_en: d.btn1_label_en ?? '',
      btn1_href: d.btn1_href ?? '',
      btn2_label_sw: d.btn2_label_sw ?? '',
      btn2_label_en: d.btn2_label_en ?? '',
      btn2_href: d.btn2_href ?? '',
    })
    try {
      setBg({
        bg_type: d.bg_type ?? 'single',
        bg_images: heroImages(d.bg_images),
        bg_video_url: d.bg_video_url ?? '',
        overlay_opacity: d.overlay_opacity ?? 0.75,
        overlay_color: d.overlay_color ?? '#020817',
        slider_interval: d.slider_interval ?? 5,
        slider_transition: d.slider_transition ?? 'fade',
      })
    } catch { /* ignore */ }
    setVerseAutoRotate(d.verse_auto_rotate ?? true)
    setVerseManualId(d.verse_manual_id ?? null)
  }, [heroData])

  const fc = (k: keyof typeof content) => (v: string) => setContent(p => ({ ...p, [k]: v }))

  // ── Save handlers ──────────────────────────────────────────────────────────

  async function saveContent() {
    try {
      await updateHero.mutateAsync(content)
      toast.success('Maudhui ya hero yamehifadhiwa.')
    } catch { toast.error('Hitilafu imetokea.') }
  }

  async function saveBackground() {
    try {
      await updateHero.mutateAsync({
        bg_type: bg.bg_type,
        bg_images: bg.bg_images,
        bg_video_url: bg.bg_video_url || null,
        overlay_opacity: bg.overlay_opacity,
        overlay_color: bg.overlay_color,
        slider_interval: bg.slider_interval,
        slider_transition: bg.slider_transition,
      })
      toast.success('Mandhari ya hero imehifadhiwa.')
    } catch { toast.error('Hitilafu imetokea.') }
  }

  async function saveVerseSettings() {
    try {
      await updateHero.mutateAsync({
        verse_auto_rotate: verseAutoRotate,
        verse_manual_id: verseAutoRotate ? null : verseManualId,
      })
      toast.success('Mipangilio ya mistari imehifadhiwa.')
    } catch { toast.error('Hitilafu imetokea.') }
  }

  // ── Image management ───────────────────────────────────────────────────────

  async function uploadHeroImage(file: File) {
    try {
      const result = await heroService.uploadImage(file)
      setBg(p => ({ ...p, bg_images: [...p.bg_images, { url: result.url, focus_x: 50, focus_y: 50 }] }))
      qc.invalidateQueries({ queryKey: ['hero'] })
      toast.success('Picha imepakiwa.')
    } catch { toast.error('Hitilafu ya kupakia picha.') }
  }

  async function deleteHeroImage(url: string) {
    const filename = url.split('/').pop() ?? ''
    try {
      await heroService.deleteImage(filename)
      setBg(p => ({ ...p, bg_images: p.bg_images.filter(img => img.url !== url) }))
      qc.invalidateQueries({ queryKey: ['hero'] })
      toast.success('Picha imefutwa.')
    } catch { toast.error('Hitilafu ya kufuta picha.') }
  }

  function moveImage(index: number, dir: -1 | 1) {
    const next = [...bg.bg_images]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setBg(p => ({ ...p, bg_images: next }))
  }

  // ── Verse CRUD ─────────────────────────────────────────────────────────────

  function openCreateVerse() {
    setEditVerseId(null)
    setVerseForm({ ...EMPTY_VERSE })
    setVerseModal(true)
  }

  function openEditVerse(v: any) {
    setEditVerseId(v.id)
    setVerseForm({
      verse_sw: v.verse_sw ?? '', verse_en: v.verse_en ?? '',
      reference_sw: v.reference_sw ?? '', reference_en: v.reference_en ?? '',
      reflection_sw: v.reflection_sw ?? '', reflection_en: v.reflection_en ?? '',
      sort_order: v.sort_order ?? 0,
    })
    setVerseModal(true)
  }

  async function handleSaveVerse() {
    if (!verseForm.verse_sw || !verseForm.reference_sw) {
      return toast.error('Mstari na andiko vinahitajika')
    }
    setSavingVerse(true)
    try {
      if (editVerseId) {
        await api.put(`/verses/${editVerseId}`, verseForm)
        qc.invalidateQueries({ queryKey: ['verses'] })
        toast.success('Mstari umesasishwa.')
      } else {
        await createVerse.mutateAsync(verseForm)
        toast.success('Mstari umeongezwa.')
      }
      setVerseModal(false)
    } catch { toast.error('Hitilafu imetokea.') }
    finally { setSavingVerse(false) }
  }

  async function handleDeleteVerse(id: number) {
    if (!confirm('Futa mstari huu?')) return
    try {
      await deleteVerseM.mutateAsync(id)
      toast.success('Imefutwa.')
    } catch { toast.error('Hitilafu imetokea.') }
  }

  const vf = (k: keyof typeof verseForm) => (v: string | number) =>
    setVerseForm(p => ({ ...p, [k]: v }))

  // ── Render ─────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--color-accent-500)', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(139,92,246,0.25)' }}>
          <Image size={20} style={{ color: 'var(--color-accent-400)' }} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
            Ukurasa wa Kwanza
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Manage the hero section, daily Scripture, and background</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        <TabBtn label="Maudhui" icon={Type} active={tab === 'content'} onClick={() => setTab('content')} />
        <TabBtn label="Mandhari" icon={Image} active={tab === 'background'} onClick={() => setTab('background')} />
        <TabBtn label="Mistari ya Biblia" icon={BookOpen} active={tab === 'verses'} onClick={() => setTab('verses')} />
      </div>

      {/* ── Tab: Content ── */}
      {tab === 'content' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="card-base p-6 space-y-5">
            <h2 className="text-white font-semibold">Jina la Kanisa</h2>
            <BilingualRow
              labelSw="Jina (SW) *" labelEn="Name (EN) *"
              sw={content.church_name_sw} en={content.church_name_en}
              onSwChange={fc('church_name_sw')} onEnChange={fc('church_name_en')}
              placeholder="Kanisa la Moravian\nJimbo la Kusini Magharibi."
              area rows={2}
            />

            <h2 className="text-white font-semibold">Kichwa Kidogo (Tagline)</h2>
            <BilingualRow
              labelSw="Tagline (SW)" labelEn="Tagline (EN)"
              sw={content.tagline_sw} en={content.tagline_en}
              onSwChange={fc('tagline_sw')} onEnChange={fc('tagline_en')}
              placeholder="Kusini Magharibi · Mbeya Tanzania"
            />

            <h2 className="text-white font-semibold">Maelezo (Subtitle)</h2>
            <BilingualRow
              labelSw="Maelezo (SW)" labelEn="Description (EN)"
              sw={content.subtitle_sw} en={content.subtitle_en}
              onSwChange={fc('subtitle_sw')} onEnChange={fc('subtitle_en')}
              placeholder="Karibu katika Kanisa la Moravian..."
              area rows={3}
            />
          </div>

          <div className="card-base p-6 space-y-4">
            <h2 className="text-white font-semibold">Vitufe vya CTA</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <FormField label="Kitufe 1 (SW)">
                <TextInput value={content.btn1_label_sw} onChange={fc('btn1_label_sw')} placeholder="Huduma Zetu" />
              </FormField>
              <FormField label="Kitufe 1 (EN)">
                <TextInput value={content.btn1_label_en} onChange={fc('btn1_label_en')} placeholder="Our Ministries" />
              </FormField>
              <FormField label="Kiungo cha Kitufe 1">
                <TextInput value={content.btn1_href} onChange={fc('btn1_href')} placeholder="/programu" />
              </FormField>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <FormField label="Kitufe 2 (SW)">
                <TextInput value={content.btn2_label_sw} onChange={fc('btn2_label_sw')} placeholder="Tazama Mahubiri" />
              </FormField>
              <FormField label="Kitufe 2 (EN)">
                <TextInput value={content.btn2_label_en} onChange={fc('btn2_label_en')} placeholder="Watch Sermons" />
              </FormField>
              <FormField label="Kiungo cha Kitufe 2">
                <TextInput value={content.btn2_href} onChange={fc('btn2_href')} placeholder="/media" />
              </FormField>
            </div>
          </div>

          <button
            onClick={saveContent}
            disabled={updateHero.isPending}
            className="btn-primary"
          >
            <Save size={16} />
            {updateHero.isPending ? 'Inahifadhi...' : 'Hifadhi Maudhui'}
          </button>
        </motion.div>
      )}

      {/* ── Tab: Background ── */}
      {tab === 'background' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* BG type selector */}
          <div className="card-base p-6 space-y-4">
            <h2 className="text-white font-semibold">Aina ya Mandhari</h2>
            <div className="flex gap-3 flex-wrap">
              {(['single', 'slider', 'video'] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setBg(p => ({ ...p, bg_type: type }))}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer"
                  style={{
                    backgroundColor: bg.bg_type === type ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.05)',
                    color: bg.bg_type === type ? 'var(--color-accent-300)' : 'var(--color-muted)',
                    border: bg.bg_type === type ? '1px solid rgba(139,92,246,0.35)' : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  {{ single: 'Picha Moja', slider: 'Picha Nyingi (Slider)', video: 'Video' }[type]}
                </button>
              ))}
            </div>
          </div>

          {/* Images (single or slider) */}
          {(bg.bg_type === 'single' || bg.bg_type === 'slider') && (
            <div className="card-base p-6 space-y-4">
              <h2 className="text-white font-semibold">
                {bg.bg_type === 'slider' ? 'Picha za Slider' : 'Picha ya Mandhari'}
              </h2>

              {bg.bg_images.length > 0 && (
                <div className="space-y-3">
                  {bg.bg_images.map(({ url }, i) => (
                    <div key={i} className="flex items-center gap-3 glass rounded-xl p-3">
                      <img src={url} alt="" className="w-20 h-14 object-cover rounded-lg flex-shrink-0" />
                      <span className="text-xs flex-1 truncate" style={{ color: 'var(--color-muted)' }}>{url}</span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => moveImage(i, -1)}
                          disabled={i === 0}
                          className="p-1.5 rounded-lg disabled:opacity-30 cursor-pointer transition-colors"
                          style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
                        >
                          <ChevronUp size={14} className="text-white" />
                        </button>
                        <button
                          onClick={() => moveImage(i, 1)}
                          disabled={i === bg.bg_images.length - 1}
                          className="p-1.5 rounded-lg disabled:opacity-30 cursor-pointer transition-colors"
                          style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
                        >
                          <ChevronDown size={14} className="text-white" />
                        </button>
                        <button
                          onClick={() => deleteHeroImage(url)}
                          className="p-1.5 rounded-lg cursor-pointer transition-colors"
                          style={{ backgroundColor: 'rgba(239,68,68,0.15)' }}
                        >
                          <Trash2 size={14} style={{ color: 'var(--color-crimson-400)' }} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload new image */}
              <div>
                <p className="text-xs mb-2" style={{ color: 'var(--color-muted)' }}>
                  Pakia picha mpya (JPG, PNG, WEBP · max 200 MB)
                </p>
                <label
                  className="flex items-center gap-2 px-4 py-3 rounded-xl cursor-pointer transition-colors"
                  style={{
                    border: '1px dashed rgba(139,92,246,0.35)',
                    backgroundColor: 'rgba(109,40,217,0.08)',
                    color: 'var(--color-accent-400)',
                  }}
                >
                  <Plus size={16} />
                  <span className="text-sm font-medium">Chagua picha</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (file) uploadHeroImage(file)
                      e.target.value = ''
                    }}
                  />
                </label>
              </div>

              {/* Slider-specific settings */}
              {bg.bg_type === 'slider' && (
                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  <FormField label="Muda wa Kubadilika (sekunde)">
                    <TextInput
                      value={String(bg.slider_interval)}
                      onChange={v => setBg(p => ({ ...p, slider_interval: parseInt(v) || 5 }))}
                      type="number"
                      placeholder="5"
                    />
                  </FormField>
                  <FormField label="Mtindo wa Mabadiliko">
                    <select
                      value={bg.slider_transition}
                      onChange={e => setBg(p => ({ ...p, slider_transition: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                      style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <option value="fade">Fade</option>
                      <option value="slide">Slide</option>
                    </select>
                  </FormField>
                </div>
              )}
            </div>
          )}

          {/* Video background */}
          {bg.bg_type === 'video' && (
            <div className="card-base p-6 space-y-4">
              <h2 className="text-white font-semibold">Video ya Mandhari</h2>
              <FormField label="URL ya Video (au pakia moja kwa moja)">
                <TextInput
                  value={bg.bg_video_url}
                  onChange={v => setBg(p => ({ ...p, bg_video_url: v }))}
                  placeholder="https://..."
                />
              </FormField>
              <MediaFileUpload
                accept="video/*"
                label="Au pakia video (MP4 · max 200 MB)"
                onUploaded={(url) => setBg(p => ({ ...p, bg_video_url: url }))}
              />
            </div>
          )}

          {/* Overlay settings */}
          <div className="card-base p-6 space-y-4">
            <h2 className="text-white font-semibold">Overlay ya Giza</h2>
            <FormField label={`Kiwango cha Udhaifu: ${Math.round(bg.overlay_opacity * 100)}%`}>
              <input
                type="range"
                min={0} max={100}
                value={Math.round(bg.overlay_opacity * 100)}
                onChange={e => setBg(p => ({ ...p, overlay_opacity: parseInt(e.target.value) / 100 }))}
                className="w-full accent-purple-500"
              />
            </FormField>
            <FormField label="Rangi ya Overlay">
              <div className="flex gap-2 flex-wrap">
                {OVERLAY_PRESETS.map(p => (
                  <button
                    key={p.color}
                    onClick={() => setBg(prev => ({ ...prev, overlay_color: p.color }))}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer"
                    style={{
                      backgroundColor: p.color,
                      border: bg.overlay_color === p.color
                        ? '2px solid var(--color-accent-400)'
                        : '2px solid rgba(255,255,255,0.1)',
                      color: 'white',
                    }}
                  >
                    {p.label}
                  </button>
                ))}
                <input
                  type="color"
                  value={bg.overlay_color}
                  onChange={e => setBg(prev => ({ ...prev, overlay_color: e.target.value }))}
                  className="w-10 h-8 rounded-lg cursor-pointer"
                  title="Chagua rangi"
                />
              </div>
            </FormField>
          </div>

          <button
            onClick={saveBackground}
            disabled={updateHero.isPending}
            className="btn-primary"
          >
            <Save size={16} />
            {updateHero.isPending ? 'Inahifadhi...' : 'Hifadhi Mandhari'}
          </button>
        </motion.div>
      )}

      {/* ── Tab: Verses ── */}
      {tab === 'verses' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          {/* Rotation setting */}
          <div className="card-base p-6 space-y-4">
            <h2 className="text-white font-semibold">Mipangilio ya Mzunguko</h2>
            <Toggle
              value={verseAutoRotate}
              onChange={setVerseAutoRotate}
              label="Mzunguko wa Kiotomatiki (kwa siku ya mwaka)"
            />
            {!verseAutoRotate && verses.length > 0 && (
              <FormField label="Chagua Mstari wa Leo">
                <select
                  value={verseManualId ?? ''}
                  onChange={e => setVerseManualId(parseInt(e.target.value) || null)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none"
                  style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="">-- Chagua --</option>
                  {verses.map((v: any) => (
                    <option key={v.id} value={v.id}>
                      {v.reference_sw} — {v.verse_sw?.substring(0, 40)}...
                    </option>
                  ))}
                </select>
              </FormField>
            )}
            <button onClick={saveVerseSettings} disabled={updateHero.isPending} className="btn-primary">
              <Save size={16} />
              Hifadhi Mipangilio
            </button>
          </div>

          {/* Verse list */}
          <div className="card-base p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-white font-semibold">
                Orodha ya Mistari ({verses.length})
              </h2>
              <button onClick={openCreateVerse} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                <Plus size={14} /> Ongeza Mstari
              </button>
            </div>

            {versesLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-xl animate-pulse" style={{ backgroundColor: 'rgba(255,255,255,0.04)' }} />)}
              </div>
            ) : verses.length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: 'var(--color-muted)' }}>
                Hakuna mistari bado. Ongeza mistari ya Biblia ili ionekane kwenye ukurasa wa kwanza.
              </p>
            ) : (
              <div className="space-y-2">
                {verses.map((v: any, i: number) => (
                  <div key={v.id} className="glass rounded-xl p-4 flex items-start gap-4">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                      style={{ backgroundColor: 'rgba(124,58,237,0.2)', color: 'var(--color-accent-400)' }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm">{v.reference_sw}</p>
                      <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-muted)' }}>
                        {v.verse_sw?.substring(0, 80)}...
                      </p>
                    </div>
                    <RowActions onEdit={() => openEditVerse(v)} onDelete={() => handleDeleteVerse(v.id)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ── Verse modal ── */}
      <AdminModal
        open={verseModal}
        onClose={() => setVerseModal(false)}
        title={editVerseId ? 'Hariri Mstari' : 'Ongeza Mstari wa Biblia'}
        onSubmit={handleSaveVerse}
        submitting={savingVerse}
        wide
      >
        <BilingualRow
          labelSw="Mstari (SW) *" labelEn="Verse (EN) *"
          sw={verseForm.verse_sw} en={verseForm.verse_en}
          onSwChange={vf('verse_sw') as any} onEnChange={vf('verse_en') as any}
          placeholder="Mwamini BWANA kwa moyo wako wote..."
          area rows={3}
        />
        <BilingualRow
          labelSw="Andiko (SW) *" labelEn="Reference (EN) *"
          sw={verseForm.reference_sw} en={verseForm.reference_en}
          onSwChange={vf('reference_sw') as any} onEnChange={vf('reference_en') as any}
          placeholder="Mithali 3:5-6"
        />
        <BilingualRow
          labelSw="Tafakuri (SW)" labelEn="Reflection (EN)"
          sw={verseForm.reflection_sw} en={verseForm.reflection_en}
          onSwChange={vf('reflection_sw') as any} onEnChange={vf('reflection_en') as any}
          placeholder="Tafakuri fupi..."
          area rows={3}
        />
        <FormField label="Mpangilio (sort_order)">
          <TextInput
            value={String(verseForm.sort_order)}
            onChange={v => setVerseForm(p => ({ ...p, sort_order: parseInt(v) || 0 }))}
            type="number"
            placeholder="0"
          />
        </FormField>
      </AdminModal>
    </div>
  )
}
