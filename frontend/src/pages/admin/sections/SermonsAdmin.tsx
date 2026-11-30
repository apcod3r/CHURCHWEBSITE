import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import ContentSection from '../../../components/admin/ui/ContentSection'
import type { Form, SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import Field from '../../../components/admin/ui/Field'
import { TextInput } from '../../../components/admin/ui/inputs'
import { mediaService } from '../../../services/content.service'
import { friendlyErrorKey } from '../../../lib/friendlyError'
import { videoEmbedUrl } from '../../../lib/video'

function VideoField({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  const link = String(form.values.video_url ?? '')
  const embed = link.trim() ? videoEmbedUrl(link) : null
  return (
    <Field id="sermon-video" label={t('sermons.fields.video_url')} optional>
      <TextInput id="sermon-video" value={link} onChange={(v) => form.set('video_url', v)} />
      {embed && <iframe className="a-video" src={embed} title={t('sermons.fields.video_url')} allowFullScreen loading="lazy" />}
      {link.trim() && !embed && <p className="a-error">{t('sermons.notVideo')}</p>}
    </Field>
  )
}

function AudioField({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null as string | null)
  const url = String(form.values.audio_url ?? '')

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type !== 'audio/mpeg' && !file.name.toLowerCase().endsWith('.mp3')) return setError(t('sermons.notMp3'))
    setError(null)
    setBusy(true)
    try {
      form.set('audio_url', (await mediaService.upload(file)).url)
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="a-field">
      <label htmlFor="sermon-audio" className="a-label">{t('sermons.fields.audio_url')}</label>
      <input id="sermon-audio" type="file" accept="audio/mpeg,.mp3" className="a-input" onChange={pick} disabled={busy} />
      {busy && <p className="a-help">{t('sermons.uploading')}</p>}
      {url && (
        <div className="a-audio">
          <audio controls preload="none" src={url} />
          <button type="button" className="a-btn a-btn-danger a-btn-small" onClick={() => form.set('audio_url', '')}>{t('sermons.removeAudio')}</button>
        </div>
      )}
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  )
}

const config: SectionConfig = {
  resource: 'sermons',
  ns: 'sermons',
  visibleField: 'published',
  pairs: [
    { name: 'title', labelKey: 'sermons.fields.title', kind: 'line', required: true },
    { name: 'series', labelKey: 'sermons.fields.series', kind: 'line' },
  ],
  fields: [
    { name: 'preacher', labelKey: 'sermons.fields.preacher', kind: 'text' },
    { name: 'date', labelKey: 'sermons.fields.date', kind: 'date' },
    { name: 'scripture', labelKey: 'sermons.fields.scripture', kind: 'text', optional: true },
    { name: 'video_url', kind: 'custom', render: (form) => <VideoField form={form} /> },
    { name: 'audio_url', kind: 'custom', render: (form) => <AudioField form={form} /> },
    { name: 'thumbnail', labelKey: 'sermons.fields.thumbnail', kind: 'image', optional: true },
    { name: 'featured', labelKey: 'sermons.fields.featured', kind: 'switch' },
  ],
  defaults: {
    preacher: '', date: new Date().toISOString().slice(0, 10), scripture: '', video_url: '', audio_url: '', thumbnail: '',
    series_sw: '', series_en: '', featured: false, published: false,
  },
  required: ['preacher', 'date'],
  featuredField: 'featured',
  imageOf: (s) => (s.thumbnail as string) || undefined,
  sort: (a, b) => String(b.date).localeCompare(String(a.date)),
  metaOf: (s) => [String(s.preacher ?? ''), String(s.date ?? ''), String(s.scripture ?? '')].filter(Boolean).join(' · '),
  toBody: (v) => ({
    ...v, video_url: v.video_url || null, audio_url: v.audio_url || null, thumbnail: v.thumbnail || null,
    scripture: v.scripture || null, series_sw: v.series_sw || null, series_en: v.series_en || null,
  }),
}

/** Admin, Sermons (recordings on the Media page). */
export default function SermonsAdmin() {
  return <ContentSection config={config} />
}
