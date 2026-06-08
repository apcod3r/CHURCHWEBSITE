import { type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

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

/** Two-column bilingual row: SW left, EN right */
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
  const Comp = area ? TextArea : TextInput
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      <FormField label={labelSw ?? '🇹🇿 Kiswahili'}>
        <Comp value={sw} onChange={onSwChange} placeholder={`${placeholder ?? ''}...`} rows={rows} />
      </FormField>
      <FormField label={labelEn ?? '🇬🇧 English'}>
        <Comp value={en} onChange={onEnChange} placeholder={`${placeholder ?? ''}...`} rows={rows} />
      </FormField>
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
      >
        ✎
      </button>
      <button
        onClick={onDelete}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs transition-colors cursor-pointer"
        style={{ backgroundColor: 'rgba(220,38,38,0.15)', color: 'var(--color-crimson-400)' }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.3)')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.15)')}
      >
        ✕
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
