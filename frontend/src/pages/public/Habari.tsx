import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, ArrowRight, Calendar } from 'lucide-react'
import { mockNews } from '../../data/mockData'
import type { Language } from '../../i18n'

const CATEGORIES = ['Zote', 'matukio', 'matangazo', 'miradi', 'vijana', 'jamii', 'teknolojia']

export default function Habari() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language as Language
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Zote')

  const filtered = mockNews.filter(n => {
    const matchCat = category === 'Zote' || n.category === category
    const matchSearch = search === '' ||
      n.title[lang].toLowerCase().includes(search.toLowerCase()) ||
      n.excerpt[lang].toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const featured = mockNews.filter(n => n.featured)[0]

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">Habari</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:news.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:news.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Featured article */}
      {featured && (
        <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-12">
          <div className="section-container">
            <Link to={`/habari/${featured.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-base overflow-hidden group"
              >
                <div className="grid lg:grid-cols-2 gap-0">
                  <div className="relative h-64 lg:h-80 bg-card-gradient flex items-center justify-center overflow-hidden">
                    <span className="text-4xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                      FEATURED
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-primary-900/50" />
                    <div className="absolute top-4 left-4">
                      <span className="badge-live">Makala Maarufu</span>
                    </div>
                  </div>
                  <div className="p-8 flex flex-col justify-center">
                    <span className="tag mb-4">{featured.category}</span>
                    <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-accent-400 transition-colors"
                      style={{ fontFamily: 'var(--font-display)' }}>
                      {featured.title[lang]}
                    </h2>
                    <p className="leading-relaxed mb-6" style={{ color: 'var(--color-muted)' }}>
                      {featured.excerpt[lang]}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-muted)' }}>
                        <Calendar size={14} style={{ color: 'var(--color-accent-400)' }} />
                        {new Date(featured.publishedAt).toLocaleDateString('sw-KE')}
                      </div>
                      <span className="text-sm font-medium flex items-center gap-1"
                        style={{ color: 'var(--color-accent-400)' }}>
                        Soma Zaidi <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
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
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-muted outline-none transition-all duration-200"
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
                  onClick={() => setCategory(cat)}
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
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* News grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${category}-${search}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((item, i) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  className="card-base overflow-hidden group"
                >
                  <Link to={`/habari/${item.id}`}>
                    <div className="h-44 bg-card-gradient flex items-center justify-center relative overflow-hidden">
                      <span className="text-white/20 font-bold text-xl" style={{ fontFamily: 'var(--font-display)' }}>
                        {item.category}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="tag">{item.category}</span>
                        <span className="text-xs" style={{ color: 'var(--color-surface-500)' }}>
                          {new Date(item.publishedAt).toLocaleDateString('sw-KE')}
                        </span>
                      </div>
                      <h3 className="text-white font-semibold mb-2 leading-snug group-hover:text-accent-400 transition-colors"
                        style={{ fontFamily: 'var(--font-display)' }}>
                        {item.title[lang]}
                      </h3>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                        {item.excerpt[lang].substring(0, 90)}...
                      </p>
                      <div className="mt-4 flex items-center gap-1 text-xs font-medium"
                        style={{ color: 'var(--color-accent-400)' }}>
                        Soma Zaidi <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-xl" style={{ color: 'var(--color-muted)' }}>{t('pages:news.noNews')}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
