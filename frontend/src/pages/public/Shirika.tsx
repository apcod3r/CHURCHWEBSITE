import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, User, ArrowRight } from 'lucide-react'
import { mockBranches } from '../../data/mockData'
import type { Language } from '../../i18n'

export default function Shirika() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language as Language

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">Shirika</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:branches.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:branches.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ backgroundColor: 'var(--color-primary-950)' }} className="py-10">
        <div className="section-container">
          <div className="grid grid-cols-3 gap-6 max-w-xl mx-auto text-center">
            {[
              { value: mockBranches.length, label: 'Matawi' },
              { value: '4', label: 'Miji Mikubwa' },
              { value: '3,500+', label: 'Wanachama' },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="text-3xl font-bold mb-1 text-gradient-accent" style={{ fontFamily: 'var(--font-display)' }}>
                  {value}
                </div>
                <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-muted)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Branches grid */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">Matawi</div>
            <h2 className="section-title text-white">{t('pages:branches.allBranches')}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {mockBranches.map((branch, i) => (
              <motion.div
                key={branch.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="card-base overflow-hidden group"
              >
                {/* Map placeholder */}
                <div className="h-48 bg-card-gradient relative overflow-hidden flex items-center justify-center">
                  <span className="text-4xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                    {branch.name.charAt(0)}
                  </span>
                  <div className="absolute top-4 left-4">
                    {i === 0 && <span className="badge-live">Kanisa Kuu</span>}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-3 flex items-center gap-3">
                    <MapPin size={16} style={{ color: 'var(--color-accent-400)' }} />
                    <span className="text-white text-sm font-medium">{branch.location[lang]}</span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-white font-bold text-lg mb-4" style={{ fontFamily: 'var(--font-display)' }}>
                    {branch.name}
                  </h3>
                  <div className="space-y-3">
                    <InfoRow icon={User} text={branch.leader} />
                    <InfoRow icon={Phone} text={branch.phone} />
                    <InfoRow icon={Mail} text={branch.email} />
                    <InfoRow icon={Clock} text={branch.serviceTime[lang]} />
                    <InfoRow icon={MapPin} text={branch.address} />
                  </div>
                  <div className="mt-5 flex gap-3">
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-sm flex items-center gap-2"
                    >
                      <MapPin size={14} />
                      <span>Pata Ramani</span>
                    </a>
                    <a
                      href={`tel:${branch.phone}`}
                      className="btn-outline text-sm flex items-center gap-2"
                    >
                      <Phone size={14} />
                      <span>Piga Simu</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container text-center max-w-2xl">
          <div className="tag mb-6 mx-auto w-fit">Ungana</div>
          <h2 className="section-title text-white mb-4">{t('pages:branches.findBranch')}</h2>
          <p className="section-subtitle mx-auto text-center mb-8">
            Tuna matawi karibu nawe. Wasiliana nasi upate tawi linalokufaa zaidi.
          </p>
          <a href="/mawasiliano" className="btn-primary mx-auto inline-flex items-center gap-2">
            <span>Wasiliana Nasi</span>
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
    </div>
  )
}

function InfoRow({ icon: Icon, text }: { icon: typeof MapPin; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ backgroundColor: 'rgba(124,58,237,0.1)' }}>
        <Icon size={12} style={{ color: 'var(--color-accent-400)' }} />
      </div>
      <span className="text-sm" style={{ color: 'var(--color-muted)' }}>{text}</span>
    </div>
  )
}
