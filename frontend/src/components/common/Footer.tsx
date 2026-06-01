import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Share2, Video, Camera, MessageCircle, Mail, Phone, MapPin, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

const SOCIAL_LINKS = [
  { icon: Share2, label: 'Facebook', href: 'https://facebook.com', color: '#1877f2' },
  { icon: Video, label: 'YouTube', href: 'https://youtube.com', color: '#ff0000' },
  { icon: Camera, label: 'Instagram', href: 'https://instagram.com', color: '#e1306c' },
  { icon: MessageCircle, label: 'WhatsApp', href: 'https://wa.me/255754000001', color: '#25d366' },
]

const QUICK_LINKS = [
  { key: 'nav.home', path: '/' },
  { key: 'nav.history', path: '/historia' },
  { key: 'nav.leadership', path: '/utawala' },
  { key: 'nav.news', path: '/habari' },
  { key: 'nav.programs', path: '/programu' },
  { key: 'nav.media', path: '/media' },
  { key: 'nav.branches', path: '/shirika' },
  { key: 'nav.departments', path: '/idara' },
  { key: 'nav.contact', path: '/mawasiliano' },
]

export default function Footer() {
  const { t } = useTranslation('common')

  return (
    <footer style={{ backgroundColor: 'var(--color-primary-950)' }} className="relative overflow-hidden">
      {/* Top gradient border */}
      <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, var(--color-accent-700), var(--color-crimson-600), var(--color-accent-700), transparent)' }} />

      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, var(--color-accent-600), transparent)' }} />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, var(--color-crimson-600), transparent)' }} />
      </div>

      <div className="section-container py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}>
                M
              </div>
              <div>
                <div className="text-white font-bold text-xl" style={{ fontFamily: 'var(--font-display)' }}>MORAVIAN</div>
                <div className="text-[10px] tracking-[0.2em] uppercase" style={{ color: 'var(--color-accent-400)' }}>
                  {t('footer.tagline')}
                </div>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--color-muted)' }}>
              Kanisa la Moravian Tanzania, Jimbo la Kusini Magharibi – Makao Makuu Mbeya. Tukiwafikia watu wote kwa Injili ya Kristo tangu 1891.
            </p>

            {/* Social Links */}
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(({ icon: Icon, label, href, color }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer"
                  style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  onMouseEnter={(e) => {
                    ;(e.currentTarget as HTMLElement).style.backgroundColor = color + '22'
                    ;(e.currentTarget as HTMLElement).style.borderColor = color + '55'
                  }}
                  onMouseLeave={(e) => {
                    ;(e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.05)'
                    ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)'
                  }}
                >
                  <Icon size={16} style={{ color }} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-5"
              style={{ fontFamily: 'var(--font-ui)' }}>
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map(({ key, path }) => (
                <li key={key}>
                  <Link
                    to={path}
                    className="text-sm transition-all duration-200 flex items-center gap-2 group"
                    style={{ color: 'var(--color-muted)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-accent-400)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-muted)')}
                  >
                    <span className="w-1 h-1 rounded-full transition-all duration-200 group-hover:w-2"
                      style={{ backgroundColor: 'var(--color-accent-600)' }} />
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-5"
              style={{ fontFamily: 'var(--font-ui)' }}>
              {t('common.address')}
            </h3>
            <ul className="space-y-4">
              {[
                { icon: MapPin, text: 'S.L.P 16, Mbeya, Tanzania\nJimbo la Kusini Magharibi' },
                { icon: Phone, text: '+255 25 250 0001\n+255 754 000 001' },
                { icon: Mail, text: 'info@moravian-tz.or.tz\naskofu@moravian-tz.or.tz' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                    <Icon size={14} style={{ color: 'var(--color-accent-400)' }} />
                  </div>
                  <span className="text-sm whitespace-pre-line leading-relaxed"
                    style={{ color: 'var(--color-muted)' }}>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-widest mb-5"
              style={{ fontFamily: 'var(--font-ui)' }}>
              {t('footer.workingHours')}
            </h3>
            <ul className="space-y-3">
              {[
                { label: t('footer.weekdays'), hours: t('footer.weekdayHours') },
                { label: t('footer.sunday'), hours: t('footer.sundayHours') },
              ].map(({ label, hours }) => (
                <li key={label} className="flex items-start gap-3">
                  <Clock size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--color-accent-400)' }} />
                  <div>
                    <div className="text-sm font-medium text-white">{label}</div>
                    <div className="text-sm" style={{ color: 'var(--color-muted)' }}>{hours}</div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 text-xs px-3 py-2 rounded-lg transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--color-muted)',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = 'white' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = 'var(--color-muted)' }}
              >
                🔐 {t('footer.adminPanel')}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs" style={{ color: 'var(--color-surface-500)' }}>
            {t('footer.copyright')}
          </p>
          <Link
            to="/privacy"
            className="text-xs transition-colors"
            style={{ color: 'var(--color-surface-500)' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-accent-400)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-surface-500)')}
          >
            {t('footer.privacyPolicy')}
          </Link>
        </div>
      </div>
    </footer>
  )
}
