import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText, Upload } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import AdminShell from '../../../components/admin/AdminShell'
import AdminModal, { FormField, TextInput, Toggle, BilingualRow, RowActions } from '../../../components/admin/AdminModal'
import { mediaService } from '../../../services/content.service'
import { useDocuments, useCreateDocument, useUpdateDocument, useDeleteDocument } from '../../../hooks/useContent'

const MAX_BYTES = 10 * 1024 * 1024
const EMPTY = {
  title_sw: '', title_en: '', description_sw: '', description_en: '',
  file_url: '', file_size: 0, file_name: '', sort_order: 0, published: false,
}
type Form = typeof EMPTY
type Doc = { [key: string]: unknown; id: number }

export function formatSize(bytes: unknown): string {
  const n = Number(bytes)
  if (!n) return ''
  return n >= 1024 * 1024 ? `${(n / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`
}

function fileNameOf(url: unknown): string {
  return typeof url === 'string' ? url.split('/').pop() ?? '' : ''
}

/** Admin: downloadable documents (constitution, policies) for the Leadership page. */
export default function DocumentsAdmin() {
  // Swahili-only like the rest of the admin until it gets its own language switch.
  const { i18n } = useTranslation()
  const t = i18n.getFixedT('sw', 'admin', 'documents')

  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null as number | null)
  const [form, setForm] = useState({ ...EMPTY } as Form)
  const [uploading, setUploading] = useState(false)
  const [fileError, setFileError] = useState('')
  const fileRef = useRef(null as HTMLInputElement | null)

  const { data, isLoading, isError } = useDocuments({ includeDrafts: true })
  const create = useCreateDocument()
  const update = useUpdateDocument(editId ?? 0)
  const del = useDeleteDocument()
  const items = (data as Doc[] | undefined) ?? []

  const f = (k: keyof Form) => (v: string | number | boolean) => setForm((p) => ({ ...p, [k]: v }))

  function openCreate() { setEditId(null); setForm({ ...EMPTY }); setFileError(''); setOpen(true) }

  function openEdit(item: Doc) {
    setEditId(item.id)
    setFileError('')
    setForm({
      title_sw: (item.title_sw as string) ?? '', title_en: (item.title_en as string) ?? '',
      description_sw: (item.description_sw as string) ?? '', description_en: (item.description_en as string) ?? '',
      file_url: (item.file_url as string) ?? '', file_size: (item.file_size as number) ?? 0,
      file_name: fileNameOf(item.file_url), sort_order: (item.sort_order as number) ?? 0, published: !!item.published,
    })
    setOpen(true)
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return setFileError(t('notPdf'))
    if (file.size > MAX_BYTES) return setFileError(t('tooBig'))
    setFileError('')
    setUploading(true)
    try {
      const res = await mediaService.upload(file)
      setForm((p) => ({ ...p, file_url: res.url, file_size: res.size, file_name: file.name }))
    } catch {
      setFileError(t('uploadError'))
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit() {
    if (!form.title_sw.trim()) return toast.error(t('needTitle'))
    if (!form.file_url) return toast.error(t('needFile'))
    const { file_name: _ignored, ...body } = form
    void _ignored
    try {
      if (editId) await update.mutateAsync(body)
      else await create.mutateAsync(body)
      toast.success(editId ? t('updated') : t('created'))
      setOpen(false)
    } catch {
      toast.error(t('error'))
    }
  }

  async function handleDelete(id: number) {
    if (!confirm(t('confirmDelete'))) return
    try { await del.mutateAsync(id); toast.success(t('deleted')) }
    catch { toast.error(t('error')) }
  }

  return (
    <>
      <AdminShell
        title={t('title')} addLabel={t('add')} onAdd={openCreate}
        isLoading={isLoading} isEmpty={!isLoading && items.length === 0} error={isError}
        emptyIcon={<FileText size={28} style={{ color: 'var(--color-accent-400)' }} />}
        emptyMessage={t('empty')}
      >
        <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>{t('intro')}</p>
        <div className="space-y-3">
          {items.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }} className="card-base p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                <FileText size={20} style={{ color: 'var(--color-accent-400)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-white font-semibold truncate">{item.title_sw as string}</div>
                <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: 'var(--color-muted)' }}>
                  <span>{formatSize(item.file_size)}</span>
                  <span className="px-2 py-0.5 rounded-full"
                    style={item.published
                      ? { backgroundColor: 'rgba(16,185,129,0.15)', color: '#34d399' }
                      : { backgroundColor: 'rgba(255,255,255,0.06)', color: 'var(--color-muted)' }}>
                    {item.published ? t('visible') : t('hidden')}
                  </span>
                  <a href={item.file_url as string} target="_blank" rel="noopener noreferrer"
                    className="underline" style={{ color: 'var(--color-accent-400)' }}>{t('open')}</a>
                </div>
              </div>
              <RowActions onEdit={() => openEdit(item)} onDelete={() => handleDelete(item.id)} />
            </motion.div>
          ))}
        </div>
      </AdminShell>

      <AdminModal open={open} onClose={() => setOpen(false)}
        title={editId ? t('editTitle') : t('newTitle')}
        onSubmit={handleSubmit} submitting={create.isPending || update.isPending || uploading} wide>

        <BilingualRow labelSw={t('titleSw')} labelEn={t('titleEn')}
          sw={form.title_sw} en={form.title_en}
          onSwChange={f('title_sw')} onEnChange={f('title_en')} placeholder={t('titlePlaceholder')} />

        <BilingualRow labelSw={t('textSw')} labelEn={t('textEn')}
          sw={form.description_sw} en={form.description_en}
          onSwChange={f('description_sw')} onEnChange={f('description_en')}
          placeholder={t('textPlaceholder')} area rows={2} />

        <FormField label={t('file')} required>
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFile} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
            className="btn-ghost flex items-center gap-2 text-sm">
            <Upload size={14} />
            <span>{uploading ? t('uploading') : t('choose')}</span>
          </button>
          {form.file_url && (
            <p className="text-xs mt-2" style={{ color: 'var(--color-muted)' }}>
              {form.file_name} · {formatSize(form.file_size)}
            </p>
          )}
          {fileError && <p className="text-xs mt-2" style={{ color: 'var(--color-crimson-400)' }}>{fileError}</p>}
        </FormField>

        <FormField label={t('order')}>
          <TextInput value={String(form.sort_order)} onChange={(v) => f('sort_order')(Number(v) || 0)} type="number" placeholder="0" />
        </FormField>

        <Toggle value={form.published} onChange={f('published')} label={t('published')} />
      </AdminModal>
    </>
  )
}
