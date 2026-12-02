import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategoryLabel } from '../../hooks/useCategoryLabel'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, User } from 'lucide-react'
import { usePrograms, useEvents } from '../../hooks/useContent'
import Pagination from '../../components/ui/Pagination'
import { l } from '../../utils/lang'
import { preview } from '../../utils/richText'

const CATS = ['Zote', 'kanisa', 'vijana', 'wanawake', 'watoto', 'jamii']
const PER_PAGE = 12

export default function Programu() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const catLabel = useCategoryLabel()
  const lang = i18n.language
  const [active, setActive] = useState('Zote')
  const [page, setPage] = useState(1)

  const { data: progData, isLoading: progLoading } = usePrograms({ page, per_page: PER_PAGE })
  const { data: eventData, isLoading: eventLoading } = useEvents({ page: 1, per_page: 6, upcoming: true })

  const allPrograms: Record<string, unknown>[] = (progData?.items ?? []) as Record<string, unknown>[]
  const total = progData?.total ?? 0
  const pages = progData?.pages ?? 1
  const events: Record<string, unknown>[] = (eventData?.items ?? []) as Record<string, unknown>[]

  const filtered = active === 'Zote'
    ? allPrograms
    : allPrograms.filter((p) => p.category === active)

  function handleCategory(cat: string) {
    setActive(cat)
    setPage(1)
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">{t('pages:programs.labels.tag')}</div>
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
                onClick={() => handleCategory(cat)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer"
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
                {cat === 'Zote' ? t('common:categories.all') : catLabel('programs', cat)}
              </button>
            ))}
          </div>

          {progLoading && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card-base h-80 animate-pulse" />
              ))}
            </div>
          )}

          {!progLoading && (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${active}-${page}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {filtered.map((prog, i) => (
                    <motion.div
                      key={prog.id as number}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      className="card-base overflow-hidden group cursor-pointer"
                    >
                      <div className="h-48 bg-card-gradient flex items-center justify-center relative overflow-hidden">
                        {prog.image ? (
                          <img loading="lazy" src={prog.image as string} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                            {l(prog, 'title', lang)}
                          </span>
                        )}
                        {!!prog.featured && (
                          <div className="absolute top-3 right-3">
                            <span className="tag text-[10px]">{t('pages:programs.labels.featured')}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <span className="tag mb-3 inline-block">{catLabel('programs', prog.category)}</span>
                        <h3 className="text-white font-bold text-lg mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                          {l(prog, 'title', lang)}
                        </h3>
                        <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--color-muted)' }}>
                          {preview(l(prog, 'description', lang), 120)}
                        </p>
                        <div className="space-y-2 pt-4 border-t border-white/[0.06]">
                          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                            <Clock size={12} style={{ color: 'var(--color-accent-400)' }} />
                            <span>{l(prog, 'schedule', lang)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                            <User size={12} style={{ color: 'var(--color-accent-400)' }} />
                            <span>{prog.leader as string}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>

              {filtered.length === 0 && !progLoading && (
                <div className="text-center py-16">
                  <p style={{ color: 'var(--color-muted)' }}>{t('pages:programs.labels.empty')}</p>
                </div>
              )}

              <Pagination
                page={page}
                pages={pages}
                total={total}
                perPage={PER_PAGE}
                onPage={(p) => { setPage(p); window.scrollTo({ top: 400, behavior: 'smooth' }) }}
              />
            </>
          )}
        </div>
      </section>

      {/* Events Calendar */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">{t('pages:programs.labels.calendar')}</div>
            <h2 className="section-title text-white">{t('pages:programs.eventsCalendar')}</h2>
          </div>

          {eventLoading && (
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card-base h-28 animate-pulse" />
              ))}
            </div>
          )}

          {!eventLoading && events.length === 0 && (
            <div className="text-center py-10">
              <p style={{ color: 'var(--color-muted)' }}>{t('pages:programs.labels.noEvents')}</p>
            </div>
          )}

          {!eventLoading && events.length > 0 && (
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {events.map((event, i) => (
                <motion.div
                  key={event.id as number}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="card-base p-5 flex gap-4"
                >
                  <div className="glass rounded-xl p-3 text-center min-w-[56px] shrink-0">
                    <div className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                      {new Date(event.date as string).getDate()}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--color-accent-400)' }}>
                      {new Date(event.date as string).toLocaleString(lang === 'en' ? 'en-GB' : 'sw', { month: 'short' })}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold text-sm mb-1 truncate">
                      {l(event, 'title', lang)}
                    </h3>
                    <p className="text-xs mb-2" style={{ color: 'var(--color-muted)' }}>
                      {preview(l(event, 'description', lang), 60)}
                    </p>
                    <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-muted)' }}>
                      <span className="flex items-center gap-1">
                        <Clock size={10} style={{ color: 'var(--color-accent-400)' }} /> {event.time as string}
                      </span>
                      <span>{l(event, 'location', lang)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
