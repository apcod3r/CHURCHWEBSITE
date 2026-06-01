import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Radio, Image, Tv, ExternalLink, Clock, ChevronRight, Volume2 } from 'lucide-react'
import { mockSermons, mockGallery } from '../../data/mockData'
import type { Language } from '../../i18n'

type MediaTab = 'tv' | 'radio' | 'gallery' | 'sermons'

export default function Media() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language as Language
  const [tab, setTab] = useState<MediaTab>('tv')
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null)

  const TABS = [
    { key: 'tv' as MediaTab, icon: Tv, label: t('pages:media.liveTV') },
    { key: 'radio' as MediaTab, icon: Radio, label: t('pages:media.liveRadio') },
    { key: 'sermons' as MediaTab, icon: Play, label: t('pages:media.previousSermons') },
    { key: 'gallery' as MediaTab, icon: Image, label: t('pages:media.gallery') },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="section-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="tag mb-5 mx-auto w-fit">Media</div>
            <h1 className="section-title text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              {t('pages:media.pageTitle')}
            </h1>
            <div className="divider-accent mx-auto mb-5" />
            <p className="section-subtitle mx-auto text-center">{t('pages:media.pageSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Tab nav */}
      <section style={{ backgroundColor: 'var(--color-primary-950)' }} className="sticky top-16 z-30 py-4 border-b border-white/[0.06]">
        <div className="section-container flex gap-2 overflow-x-auto scrollbar-none pb-1">
          {TABS.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0"
              style={tab === key ? {
                background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-600))',
                color: 'white',
              } : {
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--color-muted)',
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* ── TV Tab ── */}
          {tab === 'tv' && (
            <section className="py-20 bg-section-gradient">
              <div className="section-container">
                <div className="max-w-4xl mx-auto">
                  {/* Live player placeholder */}
                  <div className="relative aspect-video rounded-2xl overflow-hidden mb-8"
                    style={{ backgroundColor: 'var(--color-primary-950)' }}>
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
                      <div className="w-20 h-20 rounded-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))', boxShadow: 'var(--shadow-glow-accent)' }}>
                        <Play size={32} className="text-white ml-1" />
                      </div>
                      <div className="text-center">
                        <div className="badge-live mb-3 mx-auto w-fit">{t('pages:media.liveNow')}</div>
                        <p className="text-white font-semibold text-lg mb-1">Ibada ya Kanisa Inaendelea</p>
                        <p style={{ color: 'var(--color-muted)' }} className="text-sm">Unaweza kutazama kwenye YouTube au Facebook</p>
                      </div>
                    </div>
                    {/* Scan line effect */}
                    <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                      style={{
                        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.3) 2px, rgba(255,255,255,0.3) 4px)',
                      }}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { icon: '▶', label: t('pages:media.watchOnYouTube'), color: '#ff0000', href: 'https://youtube.com' },
                      { icon: '👍', label: t('pages:media.watchOnFacebook'), color: '#1877f2', href: 'https://facebook.com' },
                    ].map(({ icon, label, color, href }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card-base p-5 flex items-center gap-4 group"
                      >
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                          style={{ backgroundColor: color + '22' }}>
                          {icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-white font-semibold text-sm mb-1">{label}</div>
                          <div className="text-xs" style={{ color: 'var(--color-muted)' }}>Bonyeza kutazama moja kwa moja</div>
                        </div>
                        <ExternalLink size={16} style={{ color: 'var(--color-muted)' }}
                          className="group-hover:text-white transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ── Radio Tab ── */}
          {tab === 'radio' && (
            <section className="py-20 bg-section-gradient">
              <div className="section-container max-w-2xl mx-auto">
                <div className="card-base p-8 text-center">
                  {/* Animated radio waves */}
                  <div className="relative w-32 h-32 mx-auto mb-8">
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute inset-0 rounded-full border-2"
                        style={{ borderColor: 'var(--color-accent-600)' }}
                        animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                        transition={{ duration: 2, delay: i * 0.6, repeat: Infinity }}
                      />
                    ))}
                    <div className="absolute inset-0 flex items-center justify-center rounded-full"
                      style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}>
                      <Radio size={40} className="text-white" />
                    </div>
                  </div>
                  <div className="badge-live mb-4 mx-auto w-fit">LIVE RADIO</div>
                  <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                    Radio Kanisa FM
                  </h2>
                  <p className="mb-6" style={{ color: 'var(--color-muted)' }}>
                    Sikiliza moja kwa moja. Muziki, mafundisho, na habari za kanisa 24/7.
                  </p>
                  {/* Fake audio player */}
                  <div className="glass rounded-2xl p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <button className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}>
                        <Play size={20} className="text-white ml-0.5" />
                      </button>
                      <div className="flex-1">
                        <div className="text-white font-medium text-sm mb-1">Ibada ya Asubuhi - Mch. Samuel</div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                          <div className="h-full rounded-full w-2/5" style={{ background: 'linear-gradient(90deg, var(--color-accent-600), var(--color-accent-400))' }} />
                        </div>
                      </div>
                      <Volume2 size={18} style={{ color: 'var(--color-muted)' }} />
                    </div>
                    <div className="flex justify-between text-xs" style={{ color: 'var(--color-muted)' }}>
                      <span>18:24</span>
                      <span>45:00</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ── Sermons Tab ── */}
          {tab === 'sermons' && (
            <section className="py-20 bg-section-gradient">
              <div className="section-container">
                <div className="grid md:grid-cols-2 gap-6">
                  {mockSermons.map((sermon, i) => (
                    <motion.div
                      key={sermon.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="card-base overflow-hidden group cursor-pointer"
                    >
                      <div className="flex gap-4 p-5">
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-card-gradient flex items-center justify-center shrink-0">
                          <span className="text-2xl font-bold text-white/20" style={{ fontFamily: 'var(--font-display)' }}>
                            {sermon.preacher.charAt(0)}
                          </span>
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            style={{ backgroundColor: 'rgba(124,58,237,0.6)' }}>
                            <Play size={20} className="text-white" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-semibold text-sm mb-1 leading-snug">
                            {sermon.title[lang]}
                          </h3>
                          <p className="text-xs mb-2" style={{ color: 'var(--color-accent-400)' }}>
                            {sermon.preacher}
                          </p>
                          {sermon.scripture && (
                            <p className="text-xs mb-2" style={{ color: 'var(--color-muted)' }}>
                              📖 {sermon.scripture}
                            </p>
                          )}
                          <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-muted)' }}>
                            <span className="flex items-center gap-1">
                              <Clock size={10} style={{ color: 'var(--color-accent-400)' }} /> {sermon.duration}
                            </span>
                            <span>{new Date(sermon.date).toLocaleDateString('sw-KE')}</span>
                          </div>
                        </div>
                        <ChevronRight size={16} style={{ color: 'var(--color-muted)' }} className="self-center shrink-0" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ── Gallery Tab ── */}
          {tab === 'gallery' && (
            <section className="py-20 bg-section-gradient">
              <div className="section-container">
                {!selectedAlbum ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {mockGallery.map((album, i) => (
                      <motion.div
                        key={album.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => setSelectedAlbum(album.id)}
                        className="card-base overflow-hidden group cursor-pointer"
                      >
                        <div className="relative h-48 bg-card-gradient flex items-center justify-center overflow-hidden">
                          <span className="text-2xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                            {album.title[lang]}
                          </span>
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                            style={{ backgroundColor: 'rgba(124,58,237,0.4)' }}>
                            <div className="glass rounded-full px-4 py-2 text-white text-sm font-semibold">
                              Tazama Albamu
                            </div>
                          </div>
                          <div className="absolute bottom-3 right-3 glass rounded-lg px-2 py-1 text-xs text-white">
                            {album.photos.length} picha
                          </div>
                        </div>
                        <div className="p-5">
                          <span className="tag mb-3 inline-block">{album.category}</span>
                          <h3 className="text-white font-semibold mb-1">{album.title[lang]}</h3>
                          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                            {new Date(album.date).toLocaleDateString('sw-KE')}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div>
                    <button
                      onClick={() => setSelectedAlbum(null)}
                      className="btn-ghost mb-6 flex items-center gap-2"
                    >
                      ← Rudi
                    </button>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {mockGallery.find(a => a.id === selectedAlbum)?.photos.map((_photo, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className="aspect-square rounded-xl overflow-hidden bg-card-gradient flex items-center justify-center cursor-pointer hover:scale-105 transition-transform duration-300"
                        >
                          <span className="text-white/20 font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                            {i + 1}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
