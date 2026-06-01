import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, User } from 'lucide-react'
import { mockPrograms, mockEvents } from '../../data/mockData'
import type { Language } from '../../i18n'

const CATS = ['Zote', 'kanisa', 'vijana', 'wanawake', 'jamii']

export default function Programu() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language as Language
  const [active, setActive] = useState('Zote')

  const filtered = active === 'Zote' ? mockPrograms : mockPrograms.filter(p => p.category === active)

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">Programu</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:programs.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:programs.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          {/* Category tabs */}
          <div className="flex gap-2 flex-wrap justify-center mb-12">
            {CATS.map(cat => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer capitalize"
                style={active === cat ? {
                  background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-600))',
                  color: 'white',
                  boxShadow: 'var(--shadow-glow-accent)',
                } : {
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--color-muted)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((prog, i) => (
                <motion.div
                  key={prog.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="card-base overflow-hidden group cursor-pointer"
                >
                  <div className="h-48 bg-card-gradient flex items-center justify-center relative overflow-hidden">
                    <span className="text-2xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                      {prog.title[lang]}
                    </span>
                    {prog.featured && (
                      <div className="absolute top-3 right-3">
                        <span className="tag text-[10px]">Maarufu</span>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <span className="tag capitalize mb-3 inline-block">{prog.category}</span>
                    <h3 className="text-white font-bold text-lg mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                      {prog.title[lang]}
                    </h3>
                    <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--color-muted)' }}>
                      {prog.description[lang].substring(0, 120)}...
                    </p>
                    <div className="space-y-2 pt-4 border-t border-white/[0.06]">
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                        <Clock size={12} style={{ color: 'var(--color-accent-400)' }} />
                        <span>{prog.schedule[lang]}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                        <User size={12} style={{ color: 'var(--color-accent-400)' }} />
                        <span>{prog.leader}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Events Calendar preview */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">Kalenda</div>
            <h2 className="section-title text-white">{t('pages:programs.eventsCalendar')}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {mockEvents.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-base p-5 flex gap-4"
              >
                <div className="glass rounded-xl p-3 text-center min-w-[56px] shrink-0">
                  <div className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                    {new Date(event.date).getDate()}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--color-accent-400)' }}>
                    {new Date(event.date).toLocaleString('sw', { month: 'short' })}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm mb-1 truncate">{event.title[lang]}</h3>
                  <p className="text-xs mb-2" style={{ color: 'var(--color-muted)' }}>
                    {event.description[lang].substring(0, 60)}...
                  </p>
                  <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-muted)' }}>
                    <span className="flex items-center gap-1">
                      <Clock size={10} style={{ color: 'var(--color-accent-400)' }} /> {event.time}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
