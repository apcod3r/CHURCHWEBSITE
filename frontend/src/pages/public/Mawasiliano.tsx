import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, MessageCircle, Clock, Send, CheckCircle } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'
import { useSendMessage, useSiteSettings } from '../../hooks/useContent'
import { l } from '../../utils/lang'
import { joinLines, whatsappLink } from '../../utils/siteSettings'

export default function Mawasiliano() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language
  const { data: settingsData } = useSiteSettings()
  const st = (settingsData ?? {}) as Record<string, unknown>
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const sendMessage = useSendMessage()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await sendMessage.mutateAsync(form)
      setSent(true)
      toast.success(t('pages:contact.messageSent'))
    } catch {
      toast.error('Hitilafu imetokea. Jaribu tena.')
    }
  }

  const socialLinks = [
    { label: 'Facebook', color: '#1877f2', href: st.facebook_url as string },
    { label: 'YouTube', color: '#ff0000', href: st.youtube_url as string },
    { label: 'Instagram', color: '#e1306c', href: st.instagram_url as string },
    { label: 'WhatsApp', color: '#25d366', href: whatsappLink(st.whatsapp_number) ?? '' },
  ].filter((x) => x.href)

  const CONTACT_INFO = [
    {
      icon: MapPin,
      label: t('pages:contact.officeAddress'),
      value: l(st, 'address', lang),
      color: 'var(--color-accent-500)',
    },
    {
      icon: Phone,
      label: t('pages:contact.phoneNumbers'),
      value: joinLines(st.phone_primary, st.phone_secondary),
      color: '#10b981',
    },
    {
      icon: Mail,
      label: t('pages:contact.emailAddresses'),
      value: joinLines(st.email_primary, st.email_secondary),
      color: 'var(--color-gold-500)',
    },
    {
      icon: MessageCircle,
      label: t('pages:contact.whatsapp'),
      value: st.whatsapp_number ? `+${st.whatsapp_number as string}` : '',
      color: '#25d366',
    },
    {
      icon: Clock,
      label: t('pages:contact.workingHours'),
      value: l(st, 'office_hours', lang),
      color: 'var(--color-crimson-500)',
    },
  ]

  return (
    <div>
      <Toaster position="top-right" toastOptions={{
        style: { background: 'var(--color-primary-900)', color: 'white', border: '1px solid rgba(124,58,237,0.3)' }
      }} />

      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">{t('common:nav.contact')}</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:contact.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:contact.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Contact grid */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12">

            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              {CONTACT_INFO.some((c) => c.value) && (
              <h2 className="section-title text-white mb-8" style={{ fontFamily: 'var(--font-display)' }}>
                {t('pages:contact.labels.follow')}
              </h2>
              )}
              <div className="space-y-4">
                {CONTACT_INFO.filter((c) => c.value).map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="card-base p-5 flex gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: color + '22' }}>
                      <Icon size={20} style={{ color }} />
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider mb-1"
                        style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
                        {label}
                      </div>
                      <div className="text-sm text-white whitespace-pre-line leading-relaxed">{value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Social links (hidden when none are saved) */}
              {socialLinks.length > 0 && (
              <div className="mt-8">
                <h3 className="text-white font-semibold mb-4">{t('pages:contact.followUs')}</h3>
                <div className="flex gap-3">
                  {socialLinks.map(({ label, color, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer"
                      style={{ backgroundColor: color + '22', border: `1px solid ${color}44`, color }}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>
              )}
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              {sent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="card-base p-10 flex flex-col items-center justify-center text-center h-full min-h-[400px]"
                >
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    <CheckCircle size={40} className="text-white" />
                  </div>
                  <h3 className="text-white text-2xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)' }}>
                    {t('pages:contact.labels.thanks')}
                  </h3>
                  <p style={{ color: 'var(--color-muted)' }}>{t('pages:contact.messageSent')}</p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', subject: '', message: '' }) }}
                    className="btn-outline mt-8"
                  >
                    {t('pages:contact.labels.sendAnother')}
                  </button>
                </motion.div>
              ) : (
                <div className="card-base p-8">
                  <h3 className="text-white font-bold text-xl mb-6" style={{ fontFamily: 'var(--font-display)' }}>
                    {t('pages:contact.contactForm')}
                  </h3>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <FormField
                        label={t('pages:contact.yourName')}
                        type="text"
                        value={form.name}
                        onChange={v => setForm(f => ({ ...f, name: v }))}
                        required
                      />
                      <FormField
                        label={t('pages:contact.yourEmail')}
                        type="email"
                        value={form.email}
                        onChange={v => setForm(f => ({ ...f, email: v }))}
                        required
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <FormField
                        label={t('common.phone')}
                        type="tel"
                        value={form.phone}
                        onChange={v => setForm(f => ({ ...f, phone: v }))}
                      />
                      <FormField
                        label={t('pages:contact.subject')}
                        type="text"
                        value={form.subject}
                        onChange={v => setForm(f => ({ ...f, subject: v }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
                        style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
                        {t('pages:contact.yourMessage')} *
                      </label>
                      <textarea
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        required
                        rows={5}
                        className="w-full px-4 py-3 rounded-xl text-sm text-white resize-none outline-none transition-all duration-200"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          color: 'white',
                        }}
                        onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
                        onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
                        placeholder={t('pages:contact.labels.messagePlaceholder')}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={sendMessage.isPending}
                      className="btn-primary w-full justify-center flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {sendMessage.isPending ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>{t('pages:contact.labels.sending')}</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>{t('pages:contact.sendMessage')}</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map, when a Google Maps embed link is saved in Mipangilio (no placeholder otherwise) */}
      {!!st.map_embed_url && (
        <section className="h-80 relative overflow-hidden" style={{ backgroundColor: 'var(--color-primary-900)' }}>
          <iframe
            src={st.map_embed_url as string}
            title={t('pages:contact.mapLocation')}
            className="absolute inset-0 w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      )}
    </div>
  )
}

function FormField({ label, type, value, onChange, required }: {
  label: string; type: string; value: string; onChange: (v: string) => void; required?: boolean
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
        {label} {required && '*'}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
        style={{
          backgroundColor: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: 'white',
        }}
        onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
        onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
      />
    </div>
  )
}
