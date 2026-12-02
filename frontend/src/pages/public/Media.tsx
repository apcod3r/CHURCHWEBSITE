import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCategoryLabel } from '../../hooks/useCategoryLabel'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Radio, Image, Tv, ExternalLink, Clock, ChevronRight, MonitorPlay } from 'lucide-react'
import { useSermons, useGallery, useSiteSettings } from '../../hooks/useContent'
import { useLocation } from 'react-router-dom'
import Pagination from '../../components/ui/Pagination'
import { l } from '../../utils/lang'

type MediaTab = 'tv' | 'radio' | 'sermons' | 'gallery'
const PER_PAGE = 12

export default function Media() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const catLabel = useCategoryLabel()
  const lang = i18n.language
  const { pathname } = useLocation()
  // /media/radio and /media/gallery open their own tab
  const [tab, setTab] = useState<MediaTab>(
    pathname.endsWith('/radio') ? 'radio' : pathname.endsWith('/gallery') ? 'gallery' : 'tv',
  )
  const { data: settingsData } = useSiteSettings()
  const st = (settingsData ?? {}) as Record<string, unknown>
  const isLive = !!st.is_live && !!st.live_tv_url
  const schedule = l(st, 'schedule', i18n.language)
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null)
  const [sermonPage, setSermonPage] = useState(1)
  const [galleryPage, setGalleryPage] = useState(1)

  const { data: sermonData, isLoading: sermonLoading } = useSermons({ page: sermonPage, per_page: PER_PAGE })
  const { data: galleryData, isLoading: galleryLoading } = useGallery({ page: galleryPage, per_page: PER_PAGE })

  const sermons: Record<string, unknown>[] = (sermonData?.items ?? []) as Record<string, unknown>[]
  const albums: Record<string, unknown>[] = (galleryData?.items ?? []) as Record<string, unknown>[]
  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId)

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
            <div className="tag mb-5 mx-auto w-fit">{t('common:nav.media')}</div>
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
                  <div className="relative aspect-video rounded-2xl overflow-hidden mb-8"
                    style={{ backgroundColor: 'var(--color-primary-950)' }}>
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
                      {isLive ? (
                        <a href={st.live_tv_url as string} target="_blank" rel="noopener noreferrer"
                          aria-label={t('pages:media.watchLive')}
                          className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))', boxShadow: 'var(--shadow-glow-accent)' }}>
                          <Play size={32} className="text-white ml-1" />
                        </a>
                      ) : (
                        <div className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
                          <Tv size={32} style={{ color: 'var(--color-muted)' }} />
                        </div>
                      )}
                      <div className="text-center px-6">
                        {isLive
                          ? <div className="badge-live mb-3 mx-auto w-fit">{t('pages:media.liveNow')}</div>
                          : <p className="text-white font-semibold text-lg mb-2">{t('pages:media.notLive')}</p>}
                        {!isLive && schedule && (
                          <>
                            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--color-accent-400)' }}>
                              {t('pages:media.broadcastSchedule')}
                            </p>
                            <p style={{ color: 'var(--color-muted)' }} className="text-sm whitespace-pre-line">{schedule}</p>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                      style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.3) 2px, rgba(255,255,255,0.3) 4px)' }} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { icon: Play, label: t('pages:media.watchOnYouTube'), color: '#ff0000', href: st.youtube_url as string },
                      { icon: MonitorPlay, label: t('pages:media.watchOnFacebook'), color: '#1877f2', href: st.facebook_url as string },
                    ].filter((x) => x.href).map(({ icon: Icon, label, color, href }) => (
                      <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="card-base p-5 flex items-center gap-4 group">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + '22' }}>
                          <Icon size={20} style={{ color }} />
                        </div>
                        <div className="flex-1">
                          <div className="text-white font-semibold text-sm mb-1">{label}</div>
                          <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{t('pages:media.clickToWatch')}</div>
                        </div>
                        <ExternalLink size={16} style={{ color: 'var(--color-muted)' }} className="group-hover:text-white transition-colors" />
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
                  <div className="relative w-32 h-32 mx-auto mb-8">
                    {[...Array(3)].map((_, i) => (
                      <motion.div key={i} className="absolute inset-0 rounded-full border-2"
                        style={{ borderColor: 'var(--color-accent-600)' }}
                        animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                        transition={{ duration: 2, delay: i * 0.6, repeat: Infinity }} />
                    ))}
                    <div className="absolute inset-0 flex items-center justify-center rounded-full"
                      style={{ background: 'linear-gradient(135deg, var(--color-accent-700), var(--color-accent-500))' }}>
                      <Radio size={40} className="text-white" />
                    </div>
                  </div>
                  {st.radio_stream_url ? (
                    <>
                      <div className="badge-live mb-4 mx-auto w-fit">{t('pages:media.liveNow')}</div>
                      <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'var(--font-display)' }}>
                        {t('pages:media.liveRadio')}
                      </h2>
                      <div className="glass rounded-2xl p-6">
                        <audio controls preload="none" src={st.radio_stream_url as string} className="w-full" />
                      </div>
                      {schedule && (
                        <p className="mt-6 text-sm whitespace-pre-line" style={{ color: 'var(--color-muted)' }}>{schedule}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-lg" style={{ color: 'var(--color-muted)' }}>{t('pages:media.radioUnavailable')}</p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ── Sermons Tab ── */}
          {tab === 'sermons' && (
            <section className="py-20 bg-section-gradient">
              <div className="section-container">
                {sermonLoading && (
                  <div className="grid md:grid-cols-2 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card-base h-32 animate-pulse" />)}
                  </div>
                )}
                {!sermonLoading && sermons.length === 0 && (
                  <div className="text-center py-20">
                    <p style={{ color: 'var(--color-muted)' }}>{t('pages:media.labels.noSermons')}</p>
                  </div>
                )}
                {!sermonLoading && sermons.length > 0 && (
                  <>
                    <div className="grid md:grid-cols-2 gap-6">
                      {sermons.map((sermon, i) => (
                        <motion.div key={sermon.id as number}
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                          className="card-base overflow-hidden group cursor-pointer">
                          <div className="flex gap-4 p-5">
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-card-gradient flex items-center justify-center shrink-0">
                              {sermon.thumbnail ? (
                                <img loading="lazy" src={sermon.thumbnail as string} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-2xl font-bold text-white/20" style={{ fontFamily: 'var(--font-display)' }}>
                                  {(sermon.preacher as string)?.charAt(0)}
                                </span>
                              )}
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                style={{ backgroundColor: 'rgba(77,104,64,0.6)' }}>
                                <Play size={20} className="text-white" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-white font-semibold text-sm mb-1 leading-snug">{l(sermon, 'title', lang)}</h3>
                              <p className="text-xs mb-2" style={{ color: 'var(--color-accent-400)' }}>{sermon.preacher as string}</p>
                              {!!sermon.scripture && <p className="text-xs mb-2" style={{ color: 'var(--color-muted)' }}>{sermon.scripture as string}</p>}
                              <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-muted)' }}>
                                {!!sermon.duration && (
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} style={{ color: 'var(--color-accent-400)' }} /> {sermon.duration as string}
                                  </span>
                                )}
                                <span>{new Date(sermon.date as string).toLocaleDateString('sw-KE')}</span>
                              </div>
                            </div>
                            <ChevronRight size={16} style={{ color: 'var(--color-muted)' }} className="self-center shrink-0" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <Pagination
                      page={sermonPage}
                      pages={sermonData?.pages ?? 1}
                      total={sermonData?.total ?? 0}
                      perPage={PER_PAGE}
                      onPage={(p) => { setSermonPage(p); window.scrollTo({ top: 300, behavior: 'smooth' }) }}
                    />
                  </>
                )}
              </div>
            </section>
          )}

          {/* ── Gallery Tab ── */}
          {tab === 'gallery' && (
            <section className="py-20 bg-section-gradient">
              <div className="section-container">
                {galleryLoading && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card-base h-64 animate-pulse" />)}
                  </div>
                )}

                {!galleryLoading && !selectedAlbumId && (
                  <>
                    {albums.length === 0 && (
                      <div className="text-center py-20">
                        <p style={{ color: 'var(--color-muted)' }}>{t('pages:media.labels.noAlbums')}</p>
                      </div>
                    )}
                    {albums.length > 0 && (
                      <>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {albums.map((album, i) => (
                            <motion.div key={album.id as number}
                              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
                              onClick={() => setSelectedAlbumId(album.id as number)}
                              className="card-base overflow-hidden group cursor-pointer">
                              <div className="relative h-48 bg-card-gradient flex items-center justify-center overflow-hidden">
                                {album.cover_image ? (
                                  <img loading="lazy" src={album.cover_image as string} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-2xl font-bold text-white/10" style={{ fontFamily: 'var(--font-display)' }}>
                                    {l(album, 'title', lang)}
                                  </span>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                                  style={{ backgroundColor: 'rgba(77,104,64,0.4)' }}>
                                  <div className="glass rounded-full px-4 py-2 text-white text-sm font-semibold">{t('pages:media.labels.viewAlbum')}</div>
                                </div>
                                <div className="absolute bottom-3 right-3 glass rounded-lg px-2 py-1 text-xs text-white">
                                  {t('common:common.photoCount', { count: ((album.photos as unknown[]) ?? []).length })}
                                </div>
                              </div>
                              <div className="p-5">
                                <span className="tag mb-3 inline-block">{catLabel('gallery', album.category)}</span>
                                <h3 className="text-white font-semibold mb-1">{l(album, 'title', lang)}</h3>
                                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                                  {album.date ? new Date(album.date as string).toLocaleDateString('sw-KE') : ''}
                                </p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                        <Pagination
                          page={galleryPage}
                          pages={galleryData?.pages ?? 1}
                          total={galleryData?.total ?? 0}
                          perPage={PER_PAGE}
                          onPage={(p) => { setGalleryPage(p); window.scrollTo({ top: 300, behavior: 'smooth' }) }}
                        />
                      </>
                    )}
                  </>
                )}

                {!galleryLoading && selectedAlbumId && selectedAlbum && (
                  <div>
                    <button onClick={() => setSelectedAlbumId(null)} className="btn-ghost mb-6 flex items-center gap-2">
                      {t('pages:media.labels.back')}
                    </button>
                    <h2 className="text-white text-xl font-bold mb-6" style={{ fontFamily: 'var(--font-display)' }}>
                      {l(selectedAlbum, 'title', lang)}
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {((selectedAlbum.photos as Record<string, unknown>[]) ?? []).map((photo, i) => (
                        <motion.div key={i}
                          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
                          className="aspect-square rounded-xl overflow-hidden bg-card-gradient flex items-center justify-center cursor-pointer hover:scale-105 transition-transform duration-300">
                          {photo.url ? (
                            <img loading="lazy" src={photo.url as string} alt={l(photo, 'caption', lang)} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-white/20 font-bold" style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</span>
                          )}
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
