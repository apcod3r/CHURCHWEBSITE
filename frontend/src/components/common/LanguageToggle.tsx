import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe } from 'lucide-react'
import { useState } from 'react'
import { LANGUAGES, type Language } from '../../i18n'
import { cn } from '../../utils/cn'

interface LanguageToggleProps {
  variant?: 'pill' | 'dropdown'
  className?: string
}

export default function LanguageToggle({ variant = 'pill', className }: LanguageToggleProps) {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const current = i18n.language as Language

  const switchTo = (lang: Language) => {
    i18n.changeLanguage(lang)
    setOpen(false)
  }

  if (variant === 'pill') {
    return (
      <div className={cn('flex items-center gap-1 glass rounded-full p-1', className)}>
        {(Object.entries(LANGUAGES) as [Language, typeof LANGUAGES[Language]][]).map(([code, { flag }]) => (
          <button
            key={code}
            onClick={() => switchTo(code)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer',
              current === code
                ? 'bg-accent-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            )}
            style={current === code ? { backgroundColor: 'var(--color-accent-600)' } : {}}
          >
            {flag} {code.toUpperCase()}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className={cn('relative', className)}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 btn-ghost"
      >
        <Globe size={16} />
        <span className="text-sm font-medium">
          {LANGUAGES[current].flag} {current.toUpperCase()}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 glass rounded-xl p-2 min-w-[140px] z-50"
          >
            {(Object.entries(LANGUAGES) as [Language, typeof LANGUAGES[Language]][]).map(([code, { flag, label }]) => (
              <button
                key={code}
                onClick={() => switchTo(code)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer text-left',
                  current === code
                    ? 'text-white font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}
                style={current === code ? { backgroundColor: 'rgba(124,58,237,0.2)', color: 'var(--color-accent-400)' } : {}}
              >
                <span>{flag}</span>
                <span>{label}</span>
                {current === code && (
                  <span className="ml-auto w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--color-accent-500)' }} />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {open && (
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
      )}
    </div>
  )
}
