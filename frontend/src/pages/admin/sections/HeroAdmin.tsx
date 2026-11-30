import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import BilingualEditor from '../../../components/admin/ui/BilingualEditor'
import FormModal from '../../../components/admin/ui/FormModal'
import FormLoading from '../../../components/admin/ui/FormLoading'
import ConfirmDialog from '../../../components/admin/ui/ConfirmDialog'
import Field from '../../../components/admin/ui/Field'
import { Select, Switch, TextInput } from '../../../components/admin/ui/inputs'
import FocusPicker from '../../../components/admin/FocusPicker'
import HeroView from '../../../components/home/HeroView'
import { useHeroSettings, useUpdateHeroSettings, useVerses } from '../../../hooks/useContent'
import { useBilingualForm } from '../../../hooks/useBilingualForm'
import { mediaService, verseService } from '../../../services/content.service'
import { heroImages } from '../../../utils/heroImages'
import type { HeroImage } from '../../../utils/heroImages'
import { PREVIEW, TEXT_POSITIONS, textPosition } from '../../../lib/hero'
import { LANG_NAME, otherLang } from '../../../lib/bilingual'
import type { PairSpec } from '../../../lib/bilingual'
import { friendlyErrorKey } from '../../../lib/friendlyError'
import { l } from '../../../utils/lang'

type Values = { [key: string]: unknown }
type Form = ReturnType<typeof useBilingualForm>

const PAIRS: PairSpec[] = [
  { name: 'church_name', labelKey: 'front.fields.church_name', kind: 'text', required: true },
  { name: 'tagline', labelKey: 'front.fields.tagline', kind: 'line' },
  { name: 'subtitle', labelKey: 'front.fields.subtitle', kind: 'text' },
  { name: 'btn1_label', labelKey: 'front.fields.btn1_label', kind: 'line' },
  { name: 'btn2_label', labelKey: 'front.fields.btn2_label', kind: 'line' },
]
const PAIR_KEYS = PAIRS.flatMap((p) => [`${p.name}_sw`, `${p.name}_en`])

const VERSE_PAIRS: PairSpec[] = [
  { name: 'verse', labelKey: 'front.verseFields.verse', kind: 'text', required: true },
  { name: 'reference', labelKey: 'front.verseFields.reference', kind: 'line', required: true },
  { name: 'reflection', labelKey: 'front.verseFields.reflection', kind: 'text', required: true },
]

/** Pages a front-page button can open, named as in the website menu. */
const PAGES: [string, string][] = [
  ['/', 'home'], ['/historia', 'history'], ['/utawala', 'leadership'], ['/habari', 'news'], ['/programu', 'programs'],
  ['/media', 'media'], ['/shirika', 'branches'], ['/idara', 'departments'], ['/mawasiliano', 'contact'],
]

function toForm(hero: Values): Values {
  const v: Values = {}
  for (const k of [...PAIR_KEYS, 'btn1_href', 'btn2_href', 'bg_video_url']) v[k] = hero[k] ?? ''
  v.bg_images = heroImages(hero.bg_images)
  v.bg_type = hero.bg_type === 'video' ? 'video' : 'photos'
  v.slider_interval = hero.slider_interval ?? 5
  v.overlay_opacity = typeof hero.overlay_opacity === 'number' ? hero.overlay_opacity : 0.75
  v.overlay_color = hero.overlay_color ?? '#020817'
  v.text_position = textPosition(hero.text_position)
  v.today_verse = hero.today_verse ?? null
  return v
}

function backgroundType(v: Values) {
  if (v.bg_type === 'video') return 'video'
  return (v.bg_images as HeroImage[]).length > 1 ? 'slider' : 'single'
}

/** What the website needs. Blank words are sent as empty text (the server keeps a missing value as it was). */
function toBody(v: Values) {
  const body: Values = {}
  for (const k of PAIR_KEYS) body[k] = String(v[k] ?? '').trim()
  return {
    ...body,
    btn1_href: v.btn1_href || '/programu',
    btn2_href: v.btn2_href || '/media',
    bg_type: backgroundType(v),
    bg_images: v.bg_images,
    bg_video_url: String(v.bg_video_url ?? '').trim(),
    slider_interval: Math.max(2, Number(v.slider_interval) || 5),
    overlay_opacity: v.overlay_opacity,
    text_position: v.text_position,
  }
}

/** Admin, Front Page: photos with a focus point, welcome words, position and darkness, with previews. */
export default function HeroAdmin() {
  const { t } = useTranslation('admin')
  const [tab, setTab] = useState('front' as 'front' | 'verses')
  return (
    <div className="a-page">
      <h1 className="a-title">{t('front.title')}</h1>
      <p className="a-subtitle">{t('front.help')}</p>
      <div className="a-toolbar">
        <div role="tablist" className="a-tabs">
          <button role="tab" type="button" aria-selected={tab === 'front'} className={tab === 'front' ? 'on' : ''} onClick={() => setTab('front')}>
            {t('front.tabFront')}
          </button>
          <button role="tab" type="button" aria-selected={tab === 'verses'} className={tab === 'verses' ? 'on' : ''} onClick={() => setTab('verses')}>
            {t('front.tabVerses')}
          </button>
        </div>
      </div>
      {tab === 'front' ? <FrontLoader /> : <VersesPanel />}
    </div>
  )
}

function FrontLoader() {
  const { t } = useTranslation('admin')
  const { data, isLoading, isError } = useHeroSettings()
  const [round, setRound] = useState(0)
  const [notice, setNotice] = useState(null as string | null)
  if (isError) {
    return <p className="a-state" role="alert">{t('front.loadError')}</p>
  }
  if (isLoading || !data) {
    return <FormLoading />
  }
  return (
    <FrontEditor key={round} hero={data as Values} notice={notice}
      onRestore={() => { setNotice(null); setRound((r) => r + 1) }}
      onPublished={() => { setNotice(t('front.published')); setRound((r) => r + 1) }} />
  )
}

function FrontEditor({ hero, notice, onRestore, onPublished }: {
  hero: Values; notice: string | null; onRestore: () => void; onPublished: () => void
}) {
  const { t } = useTranslation('admin')
  const [start] = useState(() => toForm(hero))
  const form = useBilingualForm(start, PAIRS)
  const save = useUpdateHeroSettings()
  const [error, setError] = useState(null as string | null)
  const v = form.values

  const wordsChanged = PAIR_KEYS.some((k) => String(v[k] ?? '') !== String(start[k] ?? ''))
  const state = form.publishState
  const blockedBy = state.reason === 'missing' ? 'missing' : wordsChanged && !form.checked ? 'unchecked' : null
  const missing = state.missing.map((name) => t(PAIRS.find((p) => p.name === name)?.labelKey ?? name)).join(', ')
  const preview = { ...v, bg_type: backgroundType(v) }

  async function publish() {
    setError(null)
    try {
      await save.mutateAsync(toBody(v))
      onPublished()
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    }
  }

  return (
    <div className="a-front">
      <div className="a-front-main">
        <PhotosCard form={form} />
        <section className="a-card a-section">
          <h2 className="a-card-title">{t('front.words')}</h2>
          <p className="a-help">{t('front.wordsHelp')}</p>
        </section>
        <BilingualEditor form={form} pairs={PAIRS} />
        <section className="a-card a-section">
          <div className="a-two">
            <LinkSelect form={form} name="btn1_href" />
            <LinkSelect form={form} name="btn2_href" />
          </div>
        </section>
        <LayoutCard form={form} />
        <section className="a-card a-publish">
          {blockedBy === 'missing' && <p className="a-help a-reason">{t('ui.needBoth', { fields: missing })}</p>}
          {blockedBy === 'unchecked' && <p className="a-help a-reason">{t('ui.needCheck', { lang: LANG_NAME[otherLang(form.writeLang)] })}</p>}
          {notice && <p className="a-ok" role="status">{notice}</p>}
          {error && <p className="a-error" role="alert">{error}</p>}
          <div className="a-publish-actions">
            <button type="button" className="a-btn" onClick={onRestore}>{t('front.restore')}</button>
            <button type="button" className="a-btn a-btn-primary" disabled={!!blockedBy || save.isPending} onClick={() => void publish()}>
              {t('front.publish')}
            </button>
          </div>
        </section>
      </div>
      <aside className="a-front-side" aria-label={t('front.previewTitle')}>
        <h2 className="a-card-title">{t('front.previewTitle')}</h2>
        <Preview kind="computer" box={420} hero={preview} lang={form.writeLang} label={t('front.computer')} />
        <Preview kind="phone" box={170} hero={preview} lang={form.writeLang} label={t('front.phone')} />
      </aside>
    </div>
  )
}

function Preview({ kind, box, hero, lang, label }: { kind: 'computer' | 'phone'; box: number; hero: Values; lang: string; label: string }) {
  const size = PREVIEW[kind]
  return (
    <figure className="a-preview">
      <figcaption className="a-label">{label}</figcaption>
      <div className="a-preview-frame" style={{ width: box }}>
        <div style={{ width: size.width, zoom: box / size.width }}>
          <HeroView hero={hero} lang={lang} preview={kind} />
        </div>
      </div>
    </figure>
  )
}

function PhotosCard({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null as string | null)
  const images = form.values.bg_images as HeroImage[]
  const video = form.values.bg_type === 'video'
  function setImages(next: HeroImage[]) {
    form.set('bg_images', next)
  }

  async function add(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!files.length) return
    setError(null)
    setBusy(true)
    const added: HeroImage[] = []
    try {
      for (const file of files) {
        const res = await mediaService.upload(file)
        added.push({ url: res.url, focus_x: 50, focus_y: 50 })
      }
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    } finally {
      setImages([...(form.values.bg_images as HeroImage[]), ...added])
      setBusy(false)
    }
  }

  return (
    <section className="a-card a-section">
      <h2 className="a-card-title">{t('front.photos')}</h2>
      <Switch id="front-video" checked={video} onChange={(on) => form.set('bg_type', on ? 'video' : 'photos')} label={t('front.useVideo')} />
      {video ? (
        <Field id="front-video-url" label={t('front.video')}>
          <TextInput id="front-video-url" value={String(form.values.bg_video_url ?? '')} onChange={(x) => form.set('bg_video_url', x)} />
        </Field>
      ) : (
        <>
          <p className="a-help">{t('front.photosHelp')}</p>
          {images.length === 0 && <p className="a-help">{t('front.noPhotos')}</p>}
          <div className="a-front-photos">
            {images.map((img, i) => (
              <div key={`${img.url}-${i}`} className="a-front-photo">
                <FocusPicker image={img} label={t('front.photoN', { n: i + 1 })}
                  onChange={(next) => setImages(images.map((x, j) => (j === i ? next : x)))} />
                <div className="a-row-actions">
                  <span className="a-row-meta">{t('front.photoN', { n: i + 1 })}</span>
                  <button type="button" className="a-btn a-btn-danger" onClick={() => setImages(images.filter((_, j) => j !== i))}>
                    {t('front.removePhoto')}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="a-field">
            <label htmlFor="front-add" className="a-label">{t('front.addPhotos')}</label>
            <input id="front-add" type="file" accept="image/*" multiple className="a-input" onChange={add} disabled={busy} />
            {busy && <p className="a-help">{t('front.uploading')}</p>}
            {error && <p className="a-error" role="alert">{error}</p>}
          </div>
          {images.length > 1 && (
            <Field id="front-interval" label={t('front.interval')}>
              <TextInput id="front-interval" type="number" min={2} max={60} value={String(form.values.slider_interval ?? 5)}
                onChange={(x) => form.set('slider_interval', x)} />
            </Field>
          )}
        </>
      )}
    </section>
  )
}

function LinkSelect({ form, name }: { form: Form; name: 'btn1_href' | 'btn2_href' }) {
  const { t } = useTranslation(['admin', 'common'])
  const value = String(form.values[name] ?? '')
  const options = PAGES.map(([path, key]) => ({ value: path, label: t(`common:nav.${key}`) }))
  if (value && !PAGES.some(([path]) => path === value)) options.push({ value, label: value })
  return (
    <Field id={`front-${name}`} label={t(`admin:front.fields.${name}`)}>
      <Select id={`front-${name}`} value={value} onChange={(x) => form.set(name, x)} options={options} />
    </Field>
  )
}

function LayoutCard({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  const position = textPosition(form.values.text_position)
  const darkness = Math.round(Number(form.values.overlay_opacity ?? 0.75) * 100)
  return (
    <section className="a-card a-section">
      <h2 className="a-card-title">{t('front.layout')}</h2>
      <div className="a-segmented" role="group" aria-label={t('front.layout')}>
        {TEXT_POSITIONS.map((p) => (
          <button key={p} type="button" aria-pressed={position === p} className={position === p ? 'on' : ''}
            onClick={() => form.set('text_position', p)}>
            {t(`front.${p}`)}
          </button>
        ))}
      </div>
      <Field id="front-darkness" label={`${t('front.darkness')}: ${darkness}%`}>
        <input id="front-darkness" type="range" min={0} max={95} step={5} value={darkness} className="a-range"
          onChange={(e) => form.set('overlay_opacity', Number(e.target.value) / 100)} />
      </Field>
    </section>
  )
}

function VersesPanel() {
  const { t, i18n } = useTranslation('admin')
  const qc = useQueryClient()
  const { data, isLoading, isError } = useVerses({ per_page: 100 })
  const verses = ((data as { items?: Values[] } | undefined)?.items ?? []) as (Values & { id: number })[]
  const [editing, setEditing] = useState(null as Values | 'new' | null)
  const [removing, setRemoving] = useState(null as (Values & { id: number }) | null)
  const [error, setError] = useState(null as string | null)

  async function remove() {
    const v = removing
    setRemoving(null)
    if (!v) return
    try {
      await verseService.remove(v.id)
      await qc.invalidateQueries({ queryKey: ['verses'] })
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    }
  }

  return (
    <>
      <div className="a-toolbar">
        <p className="a-help">{t('front.versesHelp')}</p>
        <button type="button" className="a-btn a-btn-primary" onClick={() => setEditing('new')}>{t('front.addVerse')}</button>
      </div>
      {isError && <p className="a-state" role="alert">{t('front.loadError')}</p>}
      {isLoading && <FormLoading />}
      {!isLoading && !isError && verses.length === 0 && <p className="a-state">{t('front.noVerses')}</p>}
      <div className="a-list">
        {verses.map((v) => (
          <div key={v.id} className="a-row">
            <div className="a-row-main">
              <div className="a-row-title">{l(v, 'reference', i18n.language)}</div>
              <div className="a-row-meta">{l(v, 'verse', i18n.language)}</div>
            </div>
            <div className="a-row-actions">
              <button type="button" className="a-btn" onClick={() => setEditing(v)}>{t('ui.edit')}</button>
              <button type="button" className="a-btn a-btn-danger" onClick={() => setRemoving(v)}>{t('ui.remove')}</button>
            </div>
          </div>
        ))}
      </div>
      {error && <p className="a-error" role="alert">{error}</p>}
      {editing && (
        <FormModal open title={t(editing === 'new' ? 'front.newVerse' : 'front.editVerse')} onClose={() => setEditing(null)}>
          <VerseForm verse={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />
        </FormModal>
      )}
      <ConfirmDialog open={!!removing} title={t('front.confirmVerse')} body={t('front.confirmVerseBody')}
        confirmLabel={t('front.confirmYes')} cancelLabel={t('common.cancel')} onConfirm={remove} onCancel={() => setRemoving(null)} tone="danger" />
    </>
  )
}

function VerseForm({ verse, onDone }: { verse?: Values; onDone: () => void }) {
  const { t } = useTranslation('admin')
  const qc = useQueryClient()
  const keys = VERSE_PAIRS.flatMap((p) => [`${p.name}_sw`, `${p.name}_en`])
  const form = useBilingualForm(Object.fromEntries(keys.map((k) => [k, verse?.[k] ?? ''])), VERSE_PAIRS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null as string | null)
  const state = form.publishState
  const missing = state.missing.map((name) => t(VERSE_PAIRS.find((p) => p.name === name)?.labelKey ?? name)).join(', ')

  async function submit() {
    setBusy(true)
    setError(null)
    const body = { ...form.values, sort_order: Number(verse?.sort_order ?? 0) }
    try {
      if (verse?.id) await verseService.update(Number(verse.id), body)
      else await verseService.create(body)
      await qc.invalidateQueries({ queryKey: ['verses'] })
      onDone()
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="a-section-form">
      <BilingualEditor form={form} pairs={VERSE_PAIRS} />
      {state.reason === 'missing' && <p className="a-help a-reason">{t('ui.needBoth', { fields: missing })}</p>}
      {state.reason === 'unchecked' && <p className="a-help a-reason">{t('ui.needCheck', { lang: LANG_NAME[otherLang(form.writeLang)] })}</p>}
      {error && <p className="a-error" role="alert">{error}</p>}
      <div className="a-dialog-actions">
        <button type="button" className="a-btn a-btn-primary" disabled={!state.ok || busy} onClick={() => void submit()}>{t('front.save')}</button>
      </div>
    </div>
  )
}
