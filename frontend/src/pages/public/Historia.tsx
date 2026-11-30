import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useHistory, useLeaders } from '../../hooks/useContent'
import { l } from '../../utils/lang'
import { preview } from '../../utils/richText'
import RichTextView from '../../components/common/RichTextView'

type Row = Record<string, unknown>

const TYPE_COLORS: Record<string, string> = {
  founding: 'var(--color-gold-500)',
  growth: 'var(--color-accent-500)',
  leadership: 'var(--color-crimson-500)',
  achievement: '#10b981',
}

function PageHero({ title, subtitle }: { title: string; subtitle: string }) {
  const { t } = useTranslation('common')
  return (
    <section className="relative pt-36 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(124,58,237,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
      <div className="section-container relative z-10 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="tag mb-5 mx-auto w-fit">{t('common:nav.history')}</div>
          <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>{title}</h1>
          <div className="divider-accent mx-auto mb-5" />
          <p className="section-subtitle mx-auto text-center">{subtitle}</p>
        </motion.div>
      </div>
    </section>
  )
}

function TimelineItem({ milestone, index }: { milestone: Row; index: number }) {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.2 })
  const { t, i18n } = useTranslation(['pages'])
  const lang = i18n.language
  const isLeft = index % 2 === 0
  const kind = (milestone.kind as string) in TYPE_COLORS ? (milestone.kind as string) : 'growth'
  const color = TYPE_COLORS[kind]

  return (
    <div ref={ref} className={`flex items-start gap-8 ${isLeft ? 'flex-row' : 'flex-row-reverse'} relative`}>
      {/* Content */}
      <motion.div
        initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 card-base p-6"
      >
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl font-bold" style={{ color, fontFamily: 'var(--font-display)' }}>
            {milestone.year as number}
          </span>
          <span className="tag text-[10px]">{t(`pages:history.kinds.${kind}`)}</span>
        </div>
        <h3 className="text-white font-semibold text-lg mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          {l(milestone, 'title', lang)}
        </h3>
        <div className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
          <RichTextView html={l(milestone, 'description', lang)} />
        </div>
      </motion.div>

      {/* Center dot */}
      <div className="flex flex-col items-center shrink-0 relative z-10">
        <motion.div
          initial={{ scale: 0 }}
          animate={inView ? { scale: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.2, type: 'spring' }}
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{ backgroundColor: color + '22', border: `2px solid ${color}` }}
        >
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color }} />
        </motion.div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />
    </div>
  )
}

export default function Historia() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language
  const { data: historyData, isLoading } = useHistory()
  const { data: leadersData } = useLeaders()
  const milestones = (historyData as Row[] | undefined) ?? []
  const formerLeaders = ((leadersData as Row[] | undefined) ?? []).filter((x) => x.is_former)

  return (
    <div>
      <PageHero title={t('pages:history.pageTitle')} subtitle={t('pages:history.pageSubtitle')} />

      {/* Timeline */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container max-w-4xl">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">{t('pages:history.labels.timeline')}</div>
            <h2 className="section-title text-white">{t('pages:history.timeline')}</h2>
          </div>
          <div className="relative space-y-12">
            {/* Vertical line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2"
              style={{ background: 'linear-gradient(180deg, transparent, var(--color-accent-700), transparent)' }} />
            {isLoading && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card-base h-32 animate-pulse" />
            ))}
            {milestones.map((item, i) => (
              <TimelineItem key={item.id as number} milestone={item} index={i} />
            ))}
          </div>
          {!isLoading && milestones.length === 0 && (
            <p className="text-center" style={{ color: 'var(--color-muted)' }}>{t('pages:history.empty')}</p>
          )}
        </div>
      </section>

      {/* Former leaders */}
      {formerLeaders.length > 0 && (
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container">
          <div className="text-center mb-12">
            <div className="tag mb-4 mx-auto w-fit">{t('pages:history.labels.leaders')}</div>
            <h2 className="section-title text-white">{t('pages:history.formerLeaders')}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {formerLeaders.map((leader, i) => (
              <motion.div
                key={leader.id as number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="card-base p-6 text-center"
              >
                <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold text-2xl overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}>
                  {leader.image
                    ? <img loading="lazy" src={leader.image as string} alt="" className="w-full h-full object-cover" />
                    : (leader.name as string)?.charAt(0)}
                </div>
                <h3 className="text-white font-semibold text-lg mb-1">{leader.name as string}</h3>
                <p className="text-sm mb-3" style={{ color: 'var(--color-accent-400)' }}>{l(leader, 'role', lang)}</p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                  {preview(l(leader, 'bio', lang), 100)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  )
}
