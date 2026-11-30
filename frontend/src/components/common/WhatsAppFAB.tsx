import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X } from 'lucide-react'
import { useState } from 'react'
import { useSiteSettings } from '../../hooks/useContent'
import { whatsappLink } from '../../utils/siteSettings'

const WHATSAPP_MESSAGE = 'Habari! Nataka kujua zaidi kuhusu Kanisa la Moravian Tanzania – Jimbo la Kusini Magharibi, Mbeya.'

export default function WhatsAppFAB() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const { data } = useSiteSettings()
  // The number comes from the admin's Mipangilio; without one the button is not shown.
  const href = whatsappLink((data as Record<string, unknown> | undefined)?.whatsapp_number, WHATSAPP_MESSAGE)
  if (!href) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="glass rounded-2xl p-5 max-w-[260px] shadow-2xl"
            style={{ border: '1px solid rgba(37,211,102,0.25)' }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#25d366' }}>
                <MessageCircle size={20} className="text-white" />
              </div>
              <div>
                <div className="text-white text-sm font-semibold">WhatsApp</div>
                <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('common:whatsapp.title')}</div>
              </div>
            </div>
            <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
              {t('common:whatsapp.welcome')}
            </p>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:opacity-90"
              style={{ backgroundColor: '#25d366' }}
            >
              <MessageCircle size={16} />
              {t('common:whatsapp.start')}
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl cursor-pointer relative"
        style={{
          backgroundColor: '#25d366',
          boxShadow: open
            ? '0 8px 32px rgba(37,211,102,0.5)'
            : '0 4px 20px rgba(37,211,102,0.4)',
        }}
        aria-label="WhatsApp"
      >
        {/* Pulse ring */}
        {!open && (
          <span className="absolute inset-0 rounded-full animate-ping opacity-25"
            style={{ backgroundColor: '#25d366' }} />
        )}
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="close"
              initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <X size={22} />
            </motion.div>
          ) : (
            <motion.div key="wa"
              initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <MessageCircle size={24} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
