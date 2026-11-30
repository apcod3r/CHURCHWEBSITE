import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../common/Navbar'
import Footer from '../common/Footer'
import WhatsAppFAB from '../common/WhatsAppFAB'
import { useSiteSettings } from '../../hooks/useContent'

export default function MainLayout() {
  const location = useLocation()
  // The look chosen in the admin's Mipangilio: "dark" (original) or "light" (white)
  const { data: settings } = useSiteSettings()
  const theme = (settings as { theme?: string } | undefined)?.theme === 'light' ? 'light' : 'dark'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  return (
    <div data-site-theme={theme} className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--color-primary-800)' }}>
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <WhatsAppFAB />
    </div>
  )
}
