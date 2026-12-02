import { useTranslation } from 'react-i18next'
import { useCategoryLabel } from '../../hooks/useCategoryLabel'
import { motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import { useNewsItem } from '../../hooks/useContent'
import { l } from '../../utils/lang'
import RichTextView from '../../components/common/RichTextView'

function isNotFound(error: unknown): boolean {
  const status = (error as { response?: { status?: number } } | null)?.response?.status
  return status === 404
}

function BackLink({ label }: { label: string }) {
  return (
    <Link to="/habari" className="btn-outline inline-flex items-center gap-2 text-sm">
      <ArrowLeft size={14} />
      <span>{label}</span>
    </Link>
  )
}

/** The full news article, at /habari/:id. */
export default function HabariDetail() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const catLabel = useCategoryLabel()
  const lang = i18n.language
  const { id: rawId } = useParams()
  const id = Number(rawId)
  const validId = Number.isInteger(id) && id > 0

  const { data, isLoading, isError, error } = useNewsItem(id)
  const article = data as Record<string, unknown> | undefined

  const notFound = !validId || (isError && isNotFound(error))
  const date = article?.published_at
    ? new Date(article.published_at as string).toLocaleDateString(lang === 'en' ? 'en-GB' : 'sw-KE')
    : ''

  if (notFound || isError) {
    return (
      <section className="relative pt-36 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <p className="text-xl mb-8" style={{ color: 'var(--color-muted)' }}>
            {notFound ? t('pages:news.notFound') : t('pages:news.loadError')}
          </p>
          <BackLink label={t('pages:news.backToNews')} />
        </div>
      </section>
    )
  }

  if (isLoading || !article) {
    return (
      <section className="relative pt-36 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container max-w-3xl relative z-10 space-y-6">
          <div className="card-base h-12 animate-pulse" />
          <div className="card-base h-72 animate-pulse" />
        </div>
      </section>
    )
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container max-w-4xl relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {!!article.category && <div className="tag mb-5 mx-auto w-fit">{catLabel('news', article.category)}</div>}
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {l(article, 'title', lang)}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <div className="flex flex-wrap items-center justify-center gap-5 text-sm" style={{ color: 'var(--color-muted)' }}>
              {date && (
                <span className="flex items-center gap-2">
                  <Calendar size={14} style={{ color: 'var(--color-accent-400)' }} />
                  {date}
                </span>
              )}
              {!!article.author && (
                <span className="flex items-center gap-2">
                  <User size={14} style={{ color: 'var(--color-accent-400)' }} />
                  {t('pages:news.by')} {article.author as string}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Article */}
      <section className="py-16 bg-section-gradient">
        <div className="section-container max-w-3xl">
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {!!article.image && (
              <img
                src={article.image as string}
                alt=""
                className="w-full max-h-[28rem] object-cover rounded-2xl mb-8"
              />
            )}
            <div className="card-base p-8">
              <div className="leading-relaxed text-base" style={{ color: 'var(--color-muted)' }}>
                <RichTextView html={l(article, 'content', lang)} />
              </div>
            </div>
            <div className="mt-10">
              <BackLink label={t('pages:news.backToNews')} />
            </div>
          </motion.article>
        </div>
      </section>
    </div>
  )
}
