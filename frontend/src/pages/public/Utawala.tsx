import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Mail, Phone, Download, FileText } from 'lucide-react'
import { useLeaders, useDocuments } from '../../hooks/useContent'
import { formatSize } from '../../lib/fileSize'
import { l } from '../../utils/lang'
import { preview } from '../../utils/richText'
import RichTextView from '../../components/common/RichTextView'

export default function Utawala() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language

  const { data, isLoading, isError } = useLeaders()
  const { data: docsData } = useDocuments()
  const documents = (docsData as Record<string, unknown>[] | undefined) ?? []
  const leaders: Record<string, unknown>[] = ((data as Record<string, unknown>[] | undefined) ?? [])
    .filter((x) => !x.is_former) // former leaders are shown on the History page
  const seniorLeader = leaders[0]
  const otherLeaders = leaders.slice(1)

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">{t('common:nav.leadership')}</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:leadership.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:leadership.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {isLoading && (
        <section className="py-20 bg-section-gradient">
          <div className="section-container">
            <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
              <div className="aspect-square max-w-sm mx-auto rounded-3xl card-base animate-pulse" />
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-4 rounded card-base animate-pulse" />)}
              </div>
            </div>
          </div>
        </section>
      )}

      {isError && (
        <section className="py-20 bg-section-gradient">
          <div className="section-container text-center">
            <p style={{ color: 'var(--color-muted)' }}>{t('pages:leadership.labels.loadError')}</p>
          </div>
        </section>
      )}

      {/* Senior Pastor feature */}
      {!isLoading && seniorLeader && (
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
                  {seniorLeader.image ? (
                    <img src={seniorLeader.image as string} alt={seniorLeader.name as string} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-6xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                      {(seniorLeader.name as string)?.split(' ').pop()?.charAt(0)}
                    </span>
                  )}
                  <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-4">
                    <div className="text-white font-bold">{seniorLeader.name as string}</div>
                    <div className="text-sm" style={{ color: 'var(--color-accent-400)' }}>{l(seniorLeader, 'role', lang)}</div>
                  </div>
                </div>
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
                  {seniorLeader.name as string}
                </h2>
                <p className="text-lg mb-1" style={{ color: 'var(--color-accent-400)' }}>{l(seniorLeader, 'role', lang)}</p>
                <div className="divider-accent mb-6" />
                <div className="leading-relaxed mb-6" style={{ color: 'var(--color-muted)' }}>
                  <RichTextView html={l(seniorLeader, 'bio', lang)} />
                </div>
                <div className="flex gap-3">
                  {!!seniorLeader.email && (
                    <a href={`mailto:${seniorLeader.email as string}`} className="btn-outline flex items-center gap-2 text-sm">
                      <Mail size={16} />
                      <span>{t('pages:leadership.labels.email')}</span>
                    </a>
                  )}
                  {!!seniorLeader.phone && (
                    <a href={`tel:${seniorLeader.phone as string}`} className="btn-ghost flex items-center gap-2 text-sm">
                      <Phone size={16} />
                      <span>{t('pages:leadership.labels.phone')}</span>
                    </a>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Board & Staff grid */}
      {!isLoading && otherLeaders.length > 0 && (
        <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
          <div className="section-container">
            <div className="text-center mb-12">
              <div className="tag mb-4 mx-auto w-fit">{t('pages:leadership.labels.team')}</div>
              <h2 className="section-title text-white">{t('pages:leadership.profiles')}</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherLeaders.map((leader, i) => (
                <motion.div
                  key={leader.id as number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="card-base p-6 group"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl shrink-0 overflow-hidden"
                      style={{ background: 'linear-gradient(135deg, var(--color-accent-800), var(--color-accent-600))' }}>
                      {leader.image
                        ? <img loading="lazy" src={leader.image as string} alt="" className="w-full h-full object-cover" />
                        : (leader.name as string)?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">{leader.name as string}</h3>
                      <p className="text-sm" style={{ color: 'var(--color-accent-400)' }}>{l(leader, 'role', lang)}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-muted)' }}>
                    {preview(l(leader, 'bio', lang), 120)}
                  </p>
                  {!!leader.email && (
                    <div className="flex gap-3 pt-3 border-t border-white/[0.06]">
                      <a href={`mailto:${leader.email as string}`}
                        className="text-xs flex items-center gap-1 transition-colors"
                        style={{ color: 'var(--color-muted)' }}
                        onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-accent-400)')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-muted)')}>
                        <Mail size={12} /> {leader.email as string}
                      </a>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Governance documents, uploaded in the admin (Nyaraka); hidden when there are none */}
      {documents.length > 0 && (
      <section className="py-20 bg-section-gradient">
        <div className="section-container max-w-3xl">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">{t('pages:leadership.labels.documents')}</div>
            <h2 className="section-title text-white">{t('pages:leadership.governance')}</h2>
          </div>
          <div className="space-y-4">
            {documents.map((doc) => (
              <motion.div key={doc.id as number} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                className="card-base p-5 flex items-center gap-5">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                  <FileText size={20} style={{ color: 'var(--color-accent-400)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold">{l(doc, 'title', lang)}</h3>
                  <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    {[l(doc, 'description', lang), formatSize(doc.file_size), 'PDF'].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <a href={doc.file_url as string} target="_blank" rel="noopener noreferrer" download
                  className="btn-outline flex items-center gap-2 text-sm shrink-0">
                  <Download size={14} />
                  <span>{t('common.download')}</span>
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  )
}
