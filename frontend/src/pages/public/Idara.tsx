import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Heart, Star, Music, Shield, Globe, Mail, ChevronRight, X } from 'lucide-react'
import { useDepartments } from '../../hooks/useContent'
import { l } from '../../utils/lang'
import { preview } from '../../utils/richText'
import RichTextView from '../../components/common/RichTextView'

const ICON_MAP: Record<string, typeof Users> = {
  Users, Heart, Star, Music, Shield, Globe
}

export default function Idara() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const { data: departments, isLoading, isError } = useDepartments()
  const deptList: Record<string, unknown>[] = (departments as Record<string, unknown>[] | undefined) ?? []
  const selectedDept = deptList.find((d) => d.id === selectedId) ?? null

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">{t('common:nav.departments')}</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:departments.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:departments.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Departments grid */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          {isLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card-base h-56 animate-pulse" />
              ))}
            </div>
          )}

          {isError && (
            <div className="text-center py-20">
              <p style={{ color: 'var(--color-muted)' }}>{t('pages:departments.labels.loadError')}</p>
            </div>
          )}

          {!isLoading && !isError && deptList.length === 0 && (
            <div className="text-center py-20">
              <p style={{ color: 'var(--color-muted)' }}>{t('pages:departments.labels.empty')}</p>
            </div>
          )}

          {!isLoading && deptList.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {deptList.map((dept, i) => {
                const Icon = ICON_MAP[dept.icon as string] || Users
                const color = (dept.color as string) || 'var(--color-accent-600)'
                return (
                  <motion.div
                    key={dept.id as number}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.5 }}
                    onClick={() => setSelectedId(dept.id as number)}
                    className="card-base p-6 cursor-pointer group relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl transition-all duration-300 group-hover:h-2"
                      style={{ backgroundColor: color }} />
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                      style={{ backgroundColor: color + '22', border: `1px solid ${color}44` }}>
                      <Icon size={24} style={{ color }} />
                    </div>
                    <h3 className="text-white font-bold text-xl mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                      {l(dept, 'name', lang)}
                    </h3>
                    <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--color-muted)' }}>
                      {preview(l(dept, 'description', lang), 120)}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                        <Users size={12} style={{ color }} />
                        <span>{dept.leader as string}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-semibold" style={{ color }}>
                        {t('common:cta.readMore')} <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Department detail modal */}
      <AnimatePresence>
        {selectedDept && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-8 relative"
              style={{ backgroundColor: 'var(--color-primary-900)', border: '1px solid rgba(255,255,255,0.08)' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedId(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
              >
                <X size={16} className="text-white" />
              </button>

              {(() => {
                const Icon = ICON_MAP[selectedDept.icon as string] || Users
                const color = (selectedDept.color as string) || 'var(--color-accent-600)'
                const activities = (selectedDept.activities as Record<string, unknown>[]) ?? []
                return (
                  <>
                    <div className="flex items-start gap-5 mb-6">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: color + '22', border: `2px solid ${color}55` }}>
                        <Icon size={28} style={{ color }} />
                      </div>
                      <div>
                        <h2 className="text-white text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                          {l(selectedDept, 'name', lang)}
                        </h2>
                        <p className="text-sm mt-1" style={{ color }}>
                          Kiongozi: {selectedDept.leader as string}
                        </p>
                      </div>
                    </div>

                    <div className="h-px mb-6" style={{ background: `linear-gradient(90deg, ${color}44, transparent)` }} />

                    <div className="leading-relaxed mb-6" style={{ color: 'var(--color-muted)' }}>
                      <RichTextView html={l(selectedDept, 'description', lang)} />
                    </div>

                    {activities.length > 0 && (
                      <>
                        <h3 className="text-white font-semibold mb-4">{t('pages:departments.activities')}</h3>
                        <div className="grid grid-cols-2 gap-3 mb-6">
                          {activities.map((act, i) => (
                            <div key={i} className="flex items-center gap-3 glass rounded-xl px-4 py-3">
                              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                              <span className="text-sm text-white">{l(act, 'activity', lang)}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {selectedDept.contact_email && (
                      <a
                        href={`mailto:${selectedDept.contact_email as string}`}
                        className="btn-primary w-full justify-center flex items-center gap-2"
                        style={{ background: `linear-gradient(135deg, ${color}dd, ${color})` }}
                      >
                        <Mail size={16} />
                        <span>{t('pages:departments.contactDept')}</span>
                      </a>
                    )}
                  </>
                )
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
