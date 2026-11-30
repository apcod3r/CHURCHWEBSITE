import { type ReactNode, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Languages, CheckCircle2, AlertCircle, Upload, ImageIcon, Trash2, Pencil } from 'lucide-react'
import { translateText } from '../../services/content.service'
import { api } from '../../services/api'

interface AdminModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  onSubmit: () => void
  submitting?: boolean
  submitLabel?: string
  wide?: boolean
}

export default function AdminModal({
  open, onClose, title, children,
  onSubmit, submitting, submitLabel = 'Hifadhi', wide,
}: AdminModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className={`w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[90vh] overflow-y-auto rounded-2xl p-6`}
            style={{
              backgroundColor: 'var(--color-primary-900)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                {title}
              </h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.12)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)')}
              >
                <X size={16} className="text-white" />
              </button>
            </div>

            <div className="space-y-4">{children}</div>

            {/* Footer */}
            <div className="flex gap-3 mt-6 pt-5 border-t border-white/[0.06]">
              <button
                onClick={onSubmit}
                disabled={submitting}
                className="btn-primary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting && (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}
                {submitLabel}
              </button>
              <button onClick={onClose} className="btn-outline">Ghairi</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── Shared form primitives ─────────────────────────────────────────────── */

export function FormField({
  label, required, children,
}: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
        style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
        {label}{required && ' *'}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  backgroundColor: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
  color: 'white',
} as const

const focusStyle = 'var(--color-accent-600)'
const blurStyle = 'rgba(255,255,255,0.08)'

export function TextInput({
  value, onChange, placeholder, type = 'text', required,
}: {
  value: string; onChange: (v: string) => void
  placeholder?: string; type?: string; required?: boolean
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
      style={inputStyle}
      onFocus={e => (e.target.style.borderColor = focusStyle)}
      onBlur={e => (e.target.style.borderColor = blurStyle)}
    />
  )
}

export function TextArea({
  value, onChange, placeholder, rows = 4,
}: {
  value: string; onChange: (v: string) => void; placeholder?: string; rows?: number
}) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none transition-all duration-200"
      style={inputStyle}
      onFocus={e => (e.target.style.borderColor = focusStyle)}
      onBlur={e => (e.target.style.borderColor = blurStyle)}
    />
  )
}

export function SelectInput({
  value, onChange, options,
}: {
  value: string; onChange: (v: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200 cursor-pointer"
      style={{ ...inputStyle, colorScheme: 'dark' }}
      onFocus={e => (e.target.style.borderColor = focusStyle)}
      onBlur={e => (e.target.style.borderColor = blurStyle)}
    >
      {options.map(o => (
        <option key={o.value} value={o.value} style={{ backgroundColor: '#0a1628' }}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

export function Toggle({
  value, onChange, label,
}: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <button
        type="button"
        onClick={() => onChange(!value)}
        className="relative w-10 h-5 rounded-full transition-all duration-300 cursor-pointer shrink-0"
        style={{ backgroundColor: value ? 'var(--color-accent-600)' : 'rgba(255,255,255,0.15)' }}
      >
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all duration-300 ${value ? 'left-5' : 'left-0.5'}`} />
      </button>
      <span className="text-sm" style={{ color: value ? 'white' : 'var(--color-muted)' }}>{label}</span>
    </label>
  )
}

/** Two-column bilingual row: SW left, auto-translate button, EN right */
export function BilingualRow({
  labelSw, labelEn, sw, en,
  onSwChange, onEnChange, placeholder,
  area, rows,
}: {
  labelSw?: string; labelEn?: string
  sw: string; en: string
  onSwChange: (v: string) => void; onEnChange: (v: string) => void
  placeholder?: string; area?: boolean; rows?: number
}) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const Comp = area ? TextArea : TextInput

  async function handleTranslate() {
    if (!sw.trim()) return
    setStatus('loading')
    try {
      const translated = await translateText(sw)
      onEnChange(translated)
      setStatus('done')
      setTimeout(() => setStatus('idle'), 4000)
    } catch {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 3000)
    }
  }

  const enBorderColor = status === 'done'
    ? 'var(--color-gold-500)'
    : status === 'error'
    ? 'var(--color-crimson-500)'
    : undefined

  return (
    <div className="space-y-2">
      <div className="grid sm:grid-cols-2 gap-3">
        {/* SW side */}
        <FormField label={labelSw ?? 'Kiswahili'}>
          <Comp value={sw} onChange={onSwChange} placeholder={`${placeholder ?? ''}...`} rows={rows} />
        </FormField>

        {/* EN side */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
              {labelEn ?? 'English'}
            </label>
            <button
              type="button"
              onClick={handleTranslate}
              disabled={!sw.trim() || status === 'loading'}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: status === 'loading' ? 'rgba(124,58,237,0.2)' : 'rgba(124,58,237,0.12)',
                color: 'var(--color-accent-400)',
                border: '1px solid rgba(124,58,237,0.25)',
              }}
              title="Tafsiri maandishi ya Kiswahili kwenda Kiingereza kiotomatiki"
            >
              {status === 'loading' ? (
                <>
                  <span className="w-3 h-3 border border-accent-400/40 border-t-accent-400 rounded-full animate-spin" />
                  Inatafsiri…
                </>
              ) : (
                <>
                  <Languages size={11} />
                  Tafsiri →EN
                </>
              )}
            </button>
          </div>
          <div className="relative">
            {area ? (
              <textarea
                value={en}
                onChange={e => { onEnChange(e.target.value); setStatus('idle') }}
                placeholder={`${placeholder ?? ''}...`}
                rows={rows ?? 4}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${enBorderColor ?? 'rgba(255,255,255,0.08)'}`,
                  color: 'white',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent-600)'; setStatus('idle') }}
                onBlur={e => (e.target.style.borderColor = enBorderColor ?? 'rgba(255,255,255,0.08)')}
              />
            ) : (
              <input
                type="text"
                value={en}
                onChange={e => { onEnChange(e.target.value); setStatus('idle') }}
                placeholder={`${placeholder ?? ''}...`}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${enBorderColor ?? 'rgba(255,255,255,0.08)'}`,
                  color: 'white',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--color-accent-600)'; setStatus('idle') }}
                onBlur={e => (e.target.style.borderColor = enBorderColor ?? 'rgba(255,255,255,0.08)')}
              />
            )}
          </div>
        </div>
      </div>

      {/* Status messages */}
      {status === 'done' && (
        <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
          style={{ backgroundColor: 'rgba(234,179,8,0.1)', color: 'var(--color-gold-400)' }}>
          <CheckCircle2 size={12} />
          Imefasiriwa kiotomatiki — angalia na hariri kabla ya kuhifadhi.
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
          style={{ backgroundColor: 'rgba(220,38,38,0.1)', color: 'var(--color-crimson-400)' }}>
          <AlertCircle size={12} />
          Tafsiri imeshindwa — angalia muunganisho wa mtandao au jaribu tena.
        </div>
      )}
    </div>
  )
}

/** Drag-and-drop / click image upload with preview */
export function ImageUpload({
  value, onChange, label, hint,
}: {
  value: string; onChange: (url: string) => void; label?: string; hint?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Faili lazima liwe picha (JPG, PNG, WEBP)'); return }
    setError(''); setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await api.post<{ url: string }>('/media/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      onChange(data.url)
    } catch {
      setError('Hitilafu ya kupakia picha. Jaribu tena.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
          {label}
        </label>
      )}

      {value ? (
        <div className="relative group rounded-xl overflow-hidden"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          <img src={value} alt="preview" className="w-full h-36 object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
            <label className="btn-outline text-xs flex items-center gap-1.5 cursor-pointer px-3 py-1.5">
              <Upload size={12} /> Badilisha
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
            <button type="button" onClick={() => onChange('')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'rgba(220,38,38,0.2)', color: 'var(--color-crimson-400)', border: '1px solid rgba(220,38,38,0.3)' }}>
              <Trash2 size={12} /> Futa
            </button>
          </div>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-3 cursor-pointer rounded-xl py-8 transition-all duration-200"
          style={{ border: '2px dashed rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.02)' }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--color-accent-600)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'rgba(124,58,237,0.12)' }}>
            {uploading
              ? <span className="w-5 h-5 border-2 border-accent-400/30 border-t-accent-400 rounded-full animate-spin" />
              : <ImageIcon size={22} style={{ color: 'var(--color-accent-400)' }} />}
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-white">{uploading ? 'Inapakia…' : 'Bonyeza kupakia picha'}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
              {hint ?? 'JPG, PNG, WEBP · max 10 MB'}
            </p>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
        </label>
      )}

      {error && (
        <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: 'var(--color-crimson-400)' }}>
          <AlertCircle size={11} /> {error}
        </p>
      )}
    </div>
  )
}

/** File upload for video / audio with progress indicator */
export function MediaFileUpload({
  onUploaded, accept = 'video/*,audio/*', label = 'Pakia Video / Sauti',
}: {
  onUploaded: (url: string, type: 'video' | 'audio') => void
  accept?: string; label?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(''); setUploading(true); setProgress(0)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await api.post<{ url: string }>('/media/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => {
          if (ev.total) setProgress(Math.round((ev.loaded / ev.total) * 100))
        },
      })
      const type = file.type.startsWith('video') ? 'video' : 'audio'
      onUploaded(data.url, type)
    } catch {
      setError('Hitilafu ya kupakia. Hakikisha faili ni chini ya 200 MB.')
    } finally {
      setUploading(false); setProgress(0)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      <label className="flex items-center gap-2 cursor-pointer w-fit btn-outline text-sm"
        style={uploading ? { opacity: 0.6, pointerEvents: 'none' } : {}}>
        {uploading
          ? <><span className="w-4 h-4 border-2 border-accent-400/30 border-t-accent-400 rounded-full animate-spin" /> {progress}%</>
          : <><Upload size={14} /> {label}</>}
        <input ref={fileRef} type="file" accept={accept} className="hidden" onChange={handleFile} disabled={uploading} />
      </label>
      {error && <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--color-crimson-400)' }}><AlertCircle size={11} /> {error}</p>}
    </div>
  )
}

/** Table row action buttons */
export function RowActions({
  onEdit, onDelete,
}: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={onEdit}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors cursor-pointer"
        style={{ backgroundColor: 'rgba(124,58,237,0.15)', color: 'var(--color-accent-400)' }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(124,58,237,0.3)')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(124,58,237,0.15)')}
        aria-label="Hariri" title="Hariri"
      >
        <Pencil size={14} />
      </button>
      <button
        onClick={onDelete}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-colors cursor-pointer"
        style={{ backgroundColor: 'rgba(220,38,38,0.15)', color: 'var(--color-crimson-400)' }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.3)')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.15)')}
        aria-label="Futa" title="Futa"
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}

/** Reusable data table */
export function AdminTable({
  columns, children,
}: { columns: string[]; children: ReactNode }) {
  return (
    <div className="card-base overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              {columns.map(col => (
                <th key={col} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminTr({
  children, onClick,
}: { children: ReactNode; onClick?: () => void }) {
  return (
    <tr
      className="transition-colors duration-150"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: onClick ? 'pointer' : undefined }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)')}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = '')}
      onClick={onClick}
    >
      {children}
    </tr>
  )
}

export function AdminTd({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={`px-4 py-3.5 ${className ?? ''}`}>{children}</td>
}

export function StatusBadge({ value, trueLabel = 'Ndiyo', falseLabel = 'Hapana' }: {
  value: boolean; trueLabel?: string; falseLabel?: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{
        backgroundColor: value ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
        color: value ? '#34d399' : 'var(--color-muted)',
      }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: value ? '#34d399' : 'var(--color-surface-500)' }} />
      {value ? trueLabel : falseLabel}
    </span>
  )
}

export function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    super_admin: 'var(--color-crimson-500)',
    admin: 'var(--color-accent-500)',
    editor: 'var(--color-gold-500)',
    viewer: 'var(--color-muted)',
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize"
      style={{ backgroundColor: (colors[role] ?? 'gray') + '22', color: colors[role] ?? 'gray' }}>
      {role.replace('_', ' ')}
    </span>
  )
}
