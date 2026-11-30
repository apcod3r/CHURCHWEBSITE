import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import ContentSection from '../../../components/admin/ui/ContentSection'
import type { Form, SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import { mediaService } from '../../../services/content.service'
import { friendlyErrorKey } from '../../../lib/friendlyError'

const CATEGORIES = ['matukio', 'ibada', 'vijana', 'miradi', 'sinodi']
type Photo = { url: string; caption_sw?: string | null; caption_en?: string | null; sort_order: number }

function photosOf(form: Form): Photo[] {
  return Array.isArray(form.values.photos) ? (form.values.photos as Photo[]) : []
}

function renumber(list: Photo[]): Photo[] {
  return list.map((p, i) => ({ ...p, sort_order: i }))
}

/** The album's photos: add several at once, remove, move up or down, pick the cover. */
function PhotoGrid({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  const [progress, setProgress] = useState(null as { n: number; total: number } | null)
  const [error, setError] = useState(null as string | null)
  const photos = photosOf(form)
  const cover = String(form.values.cover_image ?? '')
  function setPhotos(list: Photo[]) {
    form.set('photos', renumber(list))
  }

  async function add(e: ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])].filter((f) => f.type.startsWith('image/'))
    e.target.value = ''
    setError(null)
    const added: Photo[] = []
    for (const [i, file] of files.entries()) {
      setProgress({ n: i + 1, total: files.length })
      try {
        added.push({ url: (await mediaService.upload(file)).url, caption_sw: null, caption_en: null, sort_order: 0 })
      } catch (err) {
        setError(t(friendlyErrorKey(err)))
      }
    }
    setProgress(null)
    const next = [...photosOf(form), ...added]
    setPhotos(next)
    if (!cover && next[0]) form.set('cover_image', next[0].url)
  }

  function move(i: number, by: number) {
    const next = [...photos]
    const [p] = next.splice(i, 1)
    next.splice(i + by, 0, p)
    setPhotos(next)
  }

  function remove(i: number) {
    const gone = photos[i]
    setPhotos(photos.filter((_, j) => j !== i))
    if (gone?.url === cover) form.set('cover_image', '')
  }

  return (
    <div className="a-field">
      <span className="a-label">{t('photos.fields.photos')}</span>
      <label className="a-btn a-btn-primary a-file-btn">
        <span>{t('photos.add_photos')}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label={t('photos.add_photos')} onChange={add} />
      </label>
      {progress && <p className="a-help">{t('photos.uploading', progress)}</p>}
      {error && <p className="a-error" role="alert">{error}</p>}
      {photos.length === 0 ? <p className="a-help">{t('photos.none')}</p> : (
        <ol className="a-photo-grid">
          {photos.map((p, i) => (
            <li key={`${p.url}-${i}`} className="a-photo">
              <img src={p.url} alt={t('photos.photo', { n: i + 1 })} />
              <label className="a-check">
                <input type="radio" name="cover" checked={cover === p.url} onChange={() => form.set('cover_image', p.url)} />
                <span>{t('photos.cover')}</span>
              </label>
              <div className="a-photo-actions">
                <button type="button" className="a-btn a-btn-small" disabled={i === 0} onClick={() => move(i, -1)}>{t('photos.up')}</button>
                <button type="button" className="a-btn a-btn-small" disabled={i === photos.length - 1} onClick={() => move(i, 1)}>{t('photos.down')}</button>
                <button type="button" className="a-btn a-btn-danger a-btn-small" onClick={() => remove(i)}>{t('photos.removePhoto')}</button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

const config: SectionConfig = {
  resource: 'gallery',
  ns: 'photos',
  visibleField: 'published',
  pairs: [
    { name: 'title', labelKey: 'photos.fields.title', kind: 'line', required: true },
    { name: 'description', labelKey: 'photos.fields.description', kind: 'text' },
  ],
  fields: [
    { name: 'date', labelKey: 'photos.fields.date', kind: 'date' },
    { name: 'category', labelKey: 'photos.fields.category', kind: 'select',
      options: CATEGORIES.map((c) => ({ value: c, labelKey: `categories.gallery.${c}` })) },
    { name: 'photos', kind: 'custom', render: (form) => <PhotoGrid form={form} /> },
  ],
  defaults: { date: new Date().toISOString().slice(0, 10), category: CATEGORIES[0], cover_image: '', photos: [], published: false },
  imageOf: (a) => (a.cover_image as string) || undefined,
  sort: (a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')),
  metaOf: (a, t) => [String(a.date ?? ''), t('photos.count', { n: Array.isArray(a.photos) ? a.photos.length : 0 })].join(' · '),
  toBody: (v) => ({
    ...v, cover_image: v.cover_image || null, date: v.date || null,
    description_sw: v.description_sw || null, description_en: v.description_en || null,
    photos: renumber(Array.isArray(v.photos) ? (v.photos as Photo[]) : []),
  }),
}

/** Admin, Photos: albums with their photos (Media page gallery). */
export default function PhotosAdmin() {
  return <ContentSection config={config} />
}
