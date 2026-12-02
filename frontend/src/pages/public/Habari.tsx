import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategoryLabel } from '../../hooks/useCategoryLabel'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Calendar } from 'lucide-react'
import { useNews } from '../../hooks/useContent'
import Pagination from '../../components/ui/Pagination'
import { l } from '../../utils/lang'

const CATEGORIES = ['Zote', 'matukio', 'matangazo', 'miradi', 'vijana', 'jamii', 'teknolojia']
const PER_PAGE = 12

export default function Habari() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const catLabel = useCategoryLabel()
  const lang = i18n.language
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Zote')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useNews({
    page,
    per_page: PER_PAGE,
    category: category === 'Zote' ? undefined : category,
  })

  const allItems: Record<string, unknown>[] = (data?.items ?? []) as Record<string, unknown>[]
  const total = data?.total ?? 0
  const pages = data?.pages ?? 1

  // Client-side search filter on current page
  const items = search
    ? allItems.filter(n =>
        l(n, 'title', lang).toLowerCase().includes(search.toLowerCase()) ||
        l(n, 'excerpt', lang).toLowerCase().includes(search.toLowerCase())
      )
    : allItems

  const featured = allItems.find((n) => n.featured)

  function handleCategory(cat: string) {
    setCategory(cat)
    setPage(1)
    setSearch('')
  }

  function handlePageChange(p: number) {
    setPage(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">{t('common:nav.news')}</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:news.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:news.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Featured article */}
      {featured && page === 1 && !search && (
        <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-12">
          <div className="section-container">
            <Link to={`/habari/${featured.id as number}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-base overflow-hidden group"
              >
                <div className="grid lg:grid-cols-2 gap-0">
                  <div className="relative h-64 lg:h-80 bg-card-gradient flex items-center justify-center overflow-hidden">
                    {featured.image ? (
                      <img src={featured.image as string} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                        {t('pages:news.labels.featuredBadge')}
                      </span>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary-900/50" />
                    <div className="absolute top-4 left-4">
                      <span className="badge-live">{t('pages:news.labels.featured')}</span>
                    </div>
                  </div>
                  <div className="p-8 flex flex-col justify-center">
                    <span className="tag mb-4">{catLabel('news', featured.category)}</span>
                    <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-accent-400 transition-colors"
                      style={{ fontFamily: 'var(--font-display)' }}>
                      {l(featured, 'title', lang)}
                    </h2>
                    <p className="leading-relaxed mb-6" style={{ color: 'var(--color-muted)' }}>
                      {l(featured, 'excerpt', lang)}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-muted)' }}>
                        <Calendar size={14} style={{ color: 'var(--color-accent-400)' }} />
                        {featured.published_at
                          ? new Date(featured.published_at as string).toLocaleDateString('sw-KE')
                          : ''}
                      </div>
                      <span className="text-sm font-medium flex items-center gap-1"
                        style={{ color: 'var(--color-accent-400)' }}>
                        {t('common:cta.readMore')} <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          </div>
        </section>
      )}

      {/* Filters & Grid */}
      <section className="py-12 bg-section-gradient">
        <div className="section-container">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--color-muted)' }} />
              <input
                type="text"
                placeholder={t('pages:news.searchNews')}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'white',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--color-accent-600)')}
                onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategory(cat)}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer"
                  style={category === cat ? {
                    backgroundColor: 'var(--color-accent-700)',
                    color: 'white',
                  } : {
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'var(--color-muted)',
                  }}
                >
                  {cat === 'Zote' ? t('common:categories.all') : catLabel('news', cat)}
                </button>
              ))}
            </div>
          </div>

          {/* Loading skeletons */}
          {isLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: PER_PAGE }).map((_, i) => (
                <div key={i} className="card-base h-72 animate-pulse" />
              ))}
            </div>
          )}

          {isError && (
            <div className="text-center py-20">
              <p style={{ color: 'var(--color-muted)' }}>{t('pages:news.labels.loadError')}</p>
            </div>
          )}

          {/* News grid */}
          {!isLoading && !isError && (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${category}-${page}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {items.map((item, i) => (
                  <motion.article
                    key={item.id as number}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.4 }}
                    className="card-base overflow-hidden group"
                  >
                    <Link to={`/habari/${item.id as number}`}>
                      <div className="h-44 bg-card-gradient flex items-center justify-center relative overflow-hidden">
                        {item.image ? (
                          <img loading="lazy" src={item.image as string} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white/20 font-bold text-xl" style={{ fontFamily: 'var(--font-display)' }}>
                            {catLabel('news', item.category)}
                          </span>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="tag">{catLabel('news', item.category)}</span>
                          <span className="text-xs" style={{ color: 'var(--color-surface-500)' }}>
                            {item.published_at
                              ? new Date(item.published_at as string).toLocaleDateString('sw-KE')
                              : ''}
                          </span>
                        </div>
                        <h3 className="text-white font-semibold mb-2 leading-snug group-hover:text-accent-400 transition-colors"
                          style={{ fontFamily: 'var(--font-display)' }}>
                          {l(item, 'title', lang)}
                        </h3>
                        <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                          {l(item, 'excerpt', lang).substring(0, 90)}...
                        </p>
                        <div className="mt-4 flex items-center gap-1 text-xs font-medium"
                          style={{ color: 'var(--color-accent-400)' }}>
                          {t('common:cta.readMore')} <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {!isLoading && !isError && items.length === 0 && (
            <div className="text-center py-20">
              <p className="text-xl" style={{ color: 'var(--color-muted)' }}>{t('pages:news.noNews')}</p>
            </div>
          )}

          {/* Pagination (only when not doing client-side search) */}
          {!search && !isLoading && total > PER_PAGE && (
            <Pagination page={page} pages={pages} total={total} perPage={PER_PAGE} onPage={handlePageChange} />
          )}
        </div>
      </section>
    </div>
  )
}
