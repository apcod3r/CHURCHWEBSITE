import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Mail, Phone, Download, Shield } from 'lucide-react'
import { mockLeaders } from '../../data/mockData'
import type { Language } from '../../i18n'

export default function Utawala() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language as Language

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">Utawala</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:leadership.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:leadership.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Senior Pastor feature */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="aspect-square max-w-sm mx-auto rounded-3xl overflow-hidden bg-card-gradient flex items-center justify-center relative"
                style={{ boxShadow: 'var(--shadow-glow-accent)' }}>
                <span className="text-6xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                  {mockLeaders[0].name.split(' ').pop()?.charAt(0)}
                </span>
                <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-4">
                  <div className="text-white font-bold">{mockLeaders[0].name}</div>
                  <div className="text-sm" style={{ color: 'var(--color-accent-400)' }}>{mockLeaders[0].role[lang]}</div>
                </div>
              </div>
              {/* Decorative ring */}
              <div className="absolute -inset-4 rounded-3xl border border-accent-700/20 -z-10" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="tag mb-4">{t('pages:leadership.seniorPastor')}</div>
              <h2 className="section-title text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                {mockLeaders[0].name}
              </h2>
              <p className="text-lg mb-1" style={{ color: 'var(--color-accent-400)' }}>{mockLeaders[0].role[lang]}</p>
              <div className="divider-accent mb-6" />
              <p className="leading-relaxed mb-6" style={{ color: 'var(--color-muted)' }}>
                {mockLeaders[0].bio[lang]}
              </p>
              <div className="flex gap-3">
                {mockLeaders[0].email && (
                  <a href={`mailto:${mockLeaders[0].email}`} className="btn-outline flex items-center gap-2 text-sm">
                    <Mail size={16} />
                    <span>Barua Pepe</span>
                  </a>
                )}
                {mockLeaders[0].phone && (
                  <a href={`tel:${mockLeaders[0].phone}`} className="btn-ghost flex items-center gap-2 text-sm">
                    <Phone size={16} />
                    <span>Simu</span>
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Board & Staff grid */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">Timu</div>
            <h2 className="section-title text-white">{t('pages:leadership.profiles')}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockLeaders.slice(1).map((leader, i) => (
              <motion.div
                key={leader.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="card-base p-6 group"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl shrink-0"
                    style={{ background: 'linear-gradient(135deg, var(--color-accent-800), var(--color-accent-600))' }}>
                    {leader.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{leader.name}</h3>
                    <p className="text-sm" style={{ color: 'var(--color-accent-400)' }}>{leader.role[lang]}</p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-muted)' }}>
                  {leader.bio[lang].substring(0, 120)}...
                </p>
                <div className="flex gap-3 pt-3 border-t border-white/[0.06]">
                  {leader.email && (
                    <a href={`mailto:${leader.email}`} className="text-xs flex items-center gap-1 transition-colors"
                      style={{ color: 'var(--color-muted)' }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-accent-400)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-muted)')}>
                      <Mail size={12} /> {leader.email}
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Governance docs */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container max-w-3xl">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">Nyaraka</div>
            <h2 className="section-title text-white">{t('pages:leadership.governance')}</h2>
          </div>
          <div className="space-y-4">
            {[
              { icon: Shield, label: t('pages:leadership.constitution'), desc: 'Hati ya msingi ya kanisa', size: '2.4 MB', type: 'PDF' },
              { icon: Shield, label: t('pages:leadership.policies'), desc: 'Sera na miongozo ya kanisa', size: '1.1 MB', type: 'PDF' },
            ].map(({ icon: Icon, label, desc, size, type }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="card-base p-5 flex items-center gap-5"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                  <Icon size={20} style={{ color: 'var(--color-accent-400)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold">{label}</h3>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{desc} · {size} · {type}</p>
                </div>
                <button className="btn-outline flex items-center gap-2 text-sm shrink-0">
                  <Download size={14} />
                  <span>{t('common.download')}</span>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
