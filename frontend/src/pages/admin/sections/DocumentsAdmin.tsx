import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import ContentSection from '../../../components/admin/ui/ContentSection'
import type { Form, SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import { mediaService } from '../../../services/content.service'
import { friendlyErrorKey } from '../../../lib/friendlyError'
import { formatSize } from '../../../lib/fileSize'

const MAX_BYTES = 10 * 1024 * 1024

function PdfField({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null as string | null)
  const url = String(form.values.file_url ?? '')

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setError(t('documents.notPdf'))
    if (file.size > MAX_BYTES) return setError(t('documents.tooBig'))
    setError(null)
    setBusy(true)
    try {
      const res = await mediaService.upload(file)
      form.set('file_url', res.url)
      form.set('file_size', res.size)
      form.set('file_name', file.name)
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="a-field">
      <label htmlFor="doc-file" className="a-label">{t('documents_sec.fields.file')}</label>
      <input id="doc-file" type="file" accept="application/pdf,.pdf" className="a-input" onChange={pick} disabled={busy} />
      {busy && <p className="a-help">{t('documents.uploading')}</p>}
      {url && <p className="a-help">{String(form.values.file_name || url.split('/').pop())} · {formatSize(form.values.file_size)}</p>}
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  )
}

const config: SectionConfig = {
  resource: 'documents',
  ns: 'documents_sec',
  visibleField: 'published',
  pairs: [
    { name: 'title', labelKey: 'documents_sec.fields.title', kind: 'line', required: true },
    { name: 'description', labelKey: 'documents_sec.fields.description', kind: 'text' },
  ],
  fields: [
    { name: 'file_url', kind: 'custom', render: (form) => <PdfField form={form} /> },
    { name: 'sort_order', labelKey: 'documents_sec.fields.sort_order', kind: 'number' },
  ],
  defaults: { file_url: '', file_size: 0, sort_order: 0, published: false },
  required: ['file_url'],
  sort: (a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) || a.id - b.id,
  metaOf: (x) => [formatSize(x.file_size), 'PDF'].filter(Boolean).join(' · '),
  toBody: (v) => {
    const { file_name: _name, ...rest } = v
    void _name
    return { ...rest, sort_order: Number(rest.sort_order) || 0 }
  },
}

/** Admin, Documents: PDFs (constitution, policies) for the Leadership page. */
export default function DocumentsAdmin() {
  return <ContentSection config={config} />
}
