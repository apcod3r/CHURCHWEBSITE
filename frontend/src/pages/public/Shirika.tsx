import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, User, ArrowRight } from 'lucide-react'
import { useBranches, useSiteSettings } from '../../hooks/useContent'
import Pagination from '../../components/ui/Pagination'
import { l } from '../../utils/lang'

const PER_PAGE = 20

export default function Shirika() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useBranches({ page, per_page: PER_PAGE })
  const { data: settingsData } = useSiteSettings()
  const branches = (data?.items ?? []) as Record<string, unknown>[]
  const total = data?.total ?? 0
  const members = (settingsData as Record<string, unknown> | undefined)?.members_count as string | undefined
  const stats = [
    { value: total ? String(total) : '', label: t('pages:home.stats.branches') },
    { value: members ?? '', label: t('pages:home.stats.members') },
  ].filter((x) => x.value)
  const pages = data?.pages ?? 1

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">{t('pages:branches.labels.tag')}</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:branches.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:branches.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Stats: real branch count and the members figure from Mipangilio; empty ones hidden */}
      {stats.length > 0 && (
      <section style={{ backgroundColor: 'var(--color-primary-950)' }} className="py-10">
        <div className="section-container">
          <div className={`grid gap-6 max-w-xl mx-auto text-center ${stats.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {stats.map(({ value, label }) => (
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
      )}

      {/* Branches grid */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">{t('pages:branches.labels.branches')}</div>
            <h2 className="section-title text-white">{t('pages:branches.allBranches')}</h2>
            {total > 0 && (
              <p className="mt-2 text-sm" style={{ color: 'var(--color-muted)' }}>
                Ukurasa {page} kati ya {pages} — jumla ya matawi {total}
              </p>
            )}
          </div>

          {isLoading && (
            <div className="grid md:grid-cols-2 gap-6">
              {Array.from({ length: PER_PAGE }).map((_, i) => (
                <div key={i} className="card-base h-72 animate-pulse" />
              ))}
            </div>
          )}

          {isError && (
            <div className="text-center py-20">
              <p style={{ color: 'var(--color-muted)' }}>{t('pages:branches.labels.loadError')}</p>
            </div>
          )}

          {!isLoading && !isError && branches.length === 0 && (
            <div className="text-center py-20">
              <p style={{ color: 'var(--color-muted)' }}>{t('pages:branches.labels.empty')}</p>
            </div>
          )}

          {!isLoading && branches.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 gap-6">
                {branches.map((branch: Record<string, unknown>, i: number) => (
                  <motion.div
                    key={branch.id as number}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % PER_PAGE) * 0.05, duration: 0.5 }}
                    className="card-base overflow-hidden group"
                  >
                    {/* Map placeholder */}
                    <div className="h-48 bg-card-gradient relative overflow-hidden flex items-center justify-center">
                      <span className="text-4xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                        {(branch.name as string)?.charAt(0)}
                      </span>
                      {i === 0 && page === 1 && (
                        <div className="absolute top-4 left-4">
                          <span className="badge-live">{t('pages:branches.labels.main')}</span>
                        </div>
                      )}
                      <div className="absolute bottom-4 left-4 right-4 glass rounded-xl p-3 flex items-center gap-3">
                        <MapPin size={16} style={{ color: 'var(--color-accent-400)' }} />
                        <span className="text-white text-sm font-medium">{l(branch, 'location', lang)}</span>
                      </div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-white font-bold text-lg mb-4" style={{ fontFamily: 'var(--font-display)' }}>
                        {branch.name as string}
                      </h3>
                      <div className="space-y-3">
                        {!!branch.leader && <InfoRow icon={User} text={branch.leader as string} />}
                        {!!branch.phone && <InfoRow icon={Phone} text={branch.phone as string} />}
                        {!!branch.email && <InfoRow icon={Mail} text={branch.email as string} />}
                        <InfoRow icon={Clock} text={l(branch, 'service_time', lang)} />
                        {!!branch.address && <InfoRow icon={MapPin} text={branch.address as string} />}
                      </div>
                      <div className="mt-5 flex gap-3 flex-wrap">
                        {!!branch.map_url && (
                          <a
                            href={branch.map_url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary text-sm flex items-center gap-2"
                          >
                            <MapPin size={14} />
                            <span>{t('pages:branches.labels.map')}</span>
                          </a>
                        )}
                        {!!branch.phone && (
                          <a
                            href={`tel:${branch.phone as string}`}
                            className="btn-outline text-sm flex items-center gap-2"
                          >
                            <Phone size={14} />
                            <span>{t('pages:branches.labels.call')}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <Pagination
                page={page}
                pages={pages}
                total={total}
                perPage={PER_PAGE}
                onPage={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
              />
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container text-center max-w-2xl">
          <div className="tag mb-6 mx-auto w-fit">{t('pages:branches.labels.connect')}</div>
          <h2 className="section-title text-white mb-4">{t('pages:branches.findBranch')}</h2>
          <p className="section-subtitle mx-auto text-center mb-8">
            {t('pages:branches.labels.near')}
          </p>
          <a href="/mawasiliano" className="btn-primary mx-auto inline-flex items-center gap-2">
            <span>{t('common:cta.contactUs')}</span>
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
