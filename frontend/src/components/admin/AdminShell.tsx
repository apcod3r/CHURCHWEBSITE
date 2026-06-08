import { type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, X } from 'lucide-react'

interface AdminShellProps {
  title: string
  addLabel: string
  onAdd: () => void
  isLoading?: boolean
  isEmpty?: boolean
  error?: boolean
  search?: { value: string; onChange: (v: string) => void; placeholder?: string }
  emptyIcon: ReactNode
  emptyMessage: string
  children: ReactNode
  /** Extra controls next to Add button */
  actions?: ReactNode
}

export default function AdminShell({
  title, addLabel, onAdd,
  isLoading, isEmpty, error,
  search, emptyIcon, emptyMessage,
  children, actions,
}: AdminShellProps) {
  return (
    <div className="max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h1>
        <div className="flex items-center gap-3">
          {actions}
          <button
            onClick={onAdd}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={16} />
            <span>{addLabel}</span>
          </button>
        </div>
      </div>

      {/* Search */}
      {search && (
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--color-muted)' }} />
          <input
            type="text"
            value={search.value}
            onChange={e => search.onChange(e.target.value)}
            placeholder={search.placeholder ?? 'Tafuta...'}
            className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
            style={{
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'white',
            }}
            onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
            onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
          />
          {search.value && (
            <button
              onClick={() => search.onChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              style={{ color: 'var(--color-muted)' }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Body */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="skeleton h-14 rounded-xl" />
            ))}
          </motion.div>
        ) : error ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="card-base p-12 text-center">
            <p className="text-lg mb-2" style={{ color: 'var(--color-crimson-400)' }}>
              Hitilafu: Huduma ya backend haipo au haina mawasiliano.
            </p>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              Hakikisha server ya backend inafanya kazi kwenye port 8000.
            </p>
          </motion.div>
        ) : isEmpty ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="card-base p-16 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(124,58,237,0.1)' }}>
              {emptyIcon}
            </div>
            <p className="text-lg font-medium text-white">{emptyMessage}</p>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              Bonyeza "{addLabel}" kuanza kuongeza maudhui.
            </p>
            <button onClick={onAdd} className="btn-primary mt-2 flex items-center gap-2">
              <Plus size={16} />
              <span>{addLabel}</span>
            </button>
          </motion.div>
        ) : (
          <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
