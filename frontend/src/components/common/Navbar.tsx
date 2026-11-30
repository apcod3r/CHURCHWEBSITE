import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown } from 'lucide-react'
import { cn } from '../../utils/cn'
import LanguageToggle from './LanguageToggle'

interface NavItem {
  key: string
  path: string
  children?: { key: string; path: string }[]
}

const NAV_ITEMS: NavItem[] = [
  { key: 'nav.home', path: '/' },
  { key: 'nav.history', path: '/historia' },
  { key: 'nav.leadership', path: '/utawala' },
  { key: 'nav.news', path: '/habari' },
  { key: 'nav.programs', path: '/programu' },
  {
    key: 'nav.media', path: '/media',
    children: [
      { key: 'media.liveTV', path: '/media/tv' },
      { key: 'media.liveRadio', path: '/media/radio' },
      { key: 'media.gallery', path: '/media/gallery' },
    ],
  },
  { key: 'nav.branches', path: '/shirika' },
  { key: 'nav.departments', path: '/idara' },
  { key: 'nav.contact', path: '/mawasiliano' },
]

export default function Navbar() {
  const { t } = useTranslation(['common', 'pages'])
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setActiveDropdown(null)
  }, [location.pathname])

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'site-nav fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          scrolled
            ? 'glass border-b border-white/[0.06] py-3'
            : 'bg-transparent py-5'
        )}
      >
        <div className="section-container flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg glow-accent-hover transition-all duration-300"
              style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}
            >
              M
            </div>
            <div>
              <div className="text-white font-bold text-lg leading-none" style={{ fontFamily: 'var(--font-display)' }}>
                MORAVIAN
              </div>
              <div className="text-[10px] tracking-[0.15em] uppercase" style={{ color: 'var(--color-accent-400)' }}>
                Kusini Magharibi · Mbeya
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <div
                key={item.key}
                className="relative"
                onMouseEnter={() => item.children && setActiveDropdown(item.key)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive(item.path)
                      ? 'text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  )}
                  style={isActive(item.path) ? { color: 'var(--color-accent-400)' } : {}}
                >
                  {t(item.key)}
                  {item.children && (
                    <ChevronDown
                      size={14}
                      className={cn('transition-transform duration-200', activeDropdown === item.key && 'rotate-180')}
                    />
                  )}
                </Link>

                {/* Active indicator */}
                {isActive(item.path) && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                    style={{ backgroundColor: 'var(--color-accent-500)' }}
                  />
                )}

                {/* Dropdown */}
                <AnimatePresence>
                  {item.children && activeDropdown === item.key && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-2 glass rounded-xl p-2 min-w-[180px]"
                    >
                      {item.children.map((child) => (
                        <Link
                          key={child.key}
                          to={child.path}
                          className="block px-4 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                        >
                          {t(`pages:${child.key}`)}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Right: Lang + CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <LanguageToggle variant="dropdown" />
            <Link
              to="/mawasiliano"
              className="btn-primary text-sm"
            >
              <span>{t('cta.contactUs')}</span>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden btn-ghost p-2"
            aria-label={t('common:common.toggleMenu')}
          >
            <AnimatePresence mode="wait">
              {mobileOpen ? (
                <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <X size={22} />
                </motion.div>
              ) : (
                <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Menu size={22} />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 xl:hidden"
            style={{ background: 'rgba(5,15,39,0.98)', backdropFilter: 'blur(20px)' }}
          >
            <div className="h-full flex flex-col pt-24 pb-8 px-6 overflow-y-auto">
              <div className="flex flex-col gap-2 flex-1">
                {NAV_ITEMS.map((item, i) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  >
                    <Link
                      to={item.path}
                      className={cn(
                        'block px-4 py-3.5 rounded-xl text-lg font-semibold transition-all duration-200',
                        isActive(item.path)
                          ? 'text-white'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      )}
                      style={isActive(item.path) ? {
                        backgroundColor: 'rgba(124,58,237,0.15)',
                        color: 'var(--color-accent-400)',
                        borderLeft: '3px solid var(--color-accent-600)',
                      } : {}}
                    >
                      {t(item.key)}
                    </Link>
                    {item.children && (
                      <div className="ml-4 mt-1 flex flex-col gap-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.key}
                            to={child.path}
                            className="px-4 py-2.5 rounded-lg text-sm text-slate-500 hover:text-slate-300 transition-colors"
                          >
                            → {t(`pages:${child.key}`)}
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-white/10">
                <LanguageToggle variant="pill" />
                <Link to="/mawasiliano" className="btn-primary text-sm">
                  <span>{t('cta.contactUs')}</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
