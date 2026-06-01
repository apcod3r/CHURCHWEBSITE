import { useTranslation } from 'react-i18next'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import AnimatedNumber from '../../components/ui/AnimatedNumber'
import {
  Tv, Radio, Phone, ArrowRight, Play,
  Users, MapPin, Clock, ChevronDown, Sparkles
} from 'lucide-react'
import { mockNews, mockEvents, mockPrograms } from '../../data/mockData'
import type { Language } from '../../i18n'

const EASE_SPRING = [0.22, 1, 0.36, 1] as [number, number, number, number]

const fadeUpVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: EASE_SPRING },
  }),
}

function StatCard({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  return (
    <div className="text-center">
      <div className="text-4xl md:text-5xl font-bold mb-2 text-gradient-accent" style={{ fontFamily: 'var(--font-display)' }}>
        <AnimatedNumber end={value} duration={2200} separator="," suffix={suffix} />
      </div>
      <div className="text-sm font-medium tracking-wide uppercase" style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-ui)' }}>
        {label}
      </div>
    </div>
  )
}

export default function Home() {
  const { t, i18n } = useTranslation(['common', 'pages'])
  const lang = i18n.language as Language
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const featuredNews = mockNews.filter(n => n.featured).slice(0, 3)
  const featuredPrograms = mockPrograms.filter(p => p.featured).slice(0, 3)
  const upcomingEvents = mockEvents.filter(e => e.featured).slice(0, 3)

  return (
    <div className="overflow-x-hidden">

      {/* ── HERO ── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">

        {/* Real church building photo — parallax layer */}
        <motion.div
          className="absolute inset-0"
          style={{ y: heroY, scale: 1.08 }}
        >
          <img
            src="https://www.emct.or.tz/img/JENGO.jpg"
            alt="Kanisa la Moravian Tanzania – Jimbo la Kusini Magharibi, Mbeya"
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
        </motion.div>

        {/* Multi-layer dark overlay for readability */}
        <div className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(2,8,23,0.88) 0%, rgba(5,15,39,0.75) 45%, rgba(76,29,149,0.45) 100%)',
          }}
        />

        {/* Bottom fade so it blends into the next section */}
        <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, var(--color-primary-800))' }}
        />

        {/* Subtle scanline texture for cinematic depth */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.4) 2px, rgba(255,255,255,0.4) 4px)',
          }}
        />

        {/* Accent glow top-right */}
        <div className="absolute -top-1/4 -right-1/4 w-[700px] h-[700px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)' }} />

        {/* Accent glow bottom-left */}
        <div className="absolute -bottom-1/4 -left-1/4 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.10) 0%, transparent 70%)' }} />


        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 section-container py-32 pt-40"
        >
          <div className="max-w-3xl">
            {/* Tagline chip */}
            <motion.div
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={0}
              className="inline-flex items-center gap-2 mb-8"
            >
              <div className="glass-purple rounded-full px-4 py-2 flex items-center gap-2">
                <Sparkles size={14} style={{ color: 'var(--color-accent-400)' }} />
                <span className="text-xs font-semibold tracking-widest uppercase"
                  style={{ color: 'var(--color-accent-400)', fontFamily: 'var(--font-ui)' }}>
                  {t('pages:home.heroTagline')}
                </span>
              </div>
            </motion.div>

            {/* Main heading */}
            <motion.h1
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={1}
              className="section-title text-white mb-6"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 6vw, 4.5rem)' }}
            >
              {t('pages:home.heroTitle').split('\n').map((line, i) => (
                <span key={i} className="block">
                  {i === 1 ? <span className="text-gradient-accent">{line}</span> : line}
                </span>
              ))}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={2}
              className="section-subtitle text-lg mb-10"
            >
              {t('pages:home.heroSubtitle')}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={3}
              className="flex flex-wrap gap-4"
            >
              <a
                href="#live-tv"
                className="btn-primary group"
              >
                <Tv size={18} />
                <span>{t('cta.watchLiveTV')}</span>
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a href="#radio" className="btn-outline flex items-center gap-2">
                <Radio size={18} />
                <span>{t('cta.listenRadio')}</span>
              </a>
              <Link to="/mawasiliano" className="btn-ghost flex items-center gap-2">
                <Phone size={18} />
                <span>{t('cta.contactUs')}</span>
              </Link>
            </motion.div>

            {/* Live badge */}
            <motion.div
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={4}
              className="mt-10"
            >
              <span className="badge-live">{t('common.liveNow')}</span>
              <span className="text-sm ml-3" style={{ color: 'var(--color-muted)' }}>
                Ibada inaendelea sasa hivi kwenye YouTube & Facebook
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-xs tracking-widest uppercase" style={{ color: 'var(--color-surface-500)' }}>Sogeza Chini</span>
          <ChevronDown size={18} style={{ color: 'var(--color-surface-500)' }} />
        </motion.div>
      </section>

      {/* ── STATS STRIP ── */}
      <section style={{ backgroundColor: 'var(--color-primary-950)' }} className="py-12 border-y border-white/[0.04]">
        <div className="section-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <StatCard value={12500} label={t('pages:home.stats.members')} suffix="+" />
            <StatCard value={6} label={t('pages:home.stats.branches')} />
            <StatCard value={133} label={t('pages:home.stats.years')} />
            <StatCard value={12} label={t('pages:home.stats.programs')} />
          </div>
        </div>
      </section>

      {/* ── LATEST NEWS ── */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          <SectionHeader
            tag="Habari"
            title={t('pages:home.latestNews')}
            subtitle={t('pages:home.latestNewsSubtitle')}
          />
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {featuredNews.map((item, i) => (
              <NewsCard key={item.id} item={item} lang={lang} index={i} />
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/habari" className="btn-outline inline-flex items-center gap-2">
              <span>{t('cta.allNews')}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CHURCH INTRO ── */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Text */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="tag mb-5">Historia</div>
              <h2 className="section-title text-white mb-6">
                {t('pages:home.churchIntro')}
              </h2>
              <div className="divider-accent mb-6" />
              <div className="space-y-4">
                <div className="glass rounded-xl p-5">
                  <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--color-accent-500)' }} />
                    Dhamira
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                    {t('pages:home.missionText')}
                  </p>
                </div>
                <div className="glass rounded-xl p-5">
                  <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--color-crimson-500)' }} />
                    Maono
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                    {t('pages:home.visionText')}
                  </p>
                </div>
              </div>
              <div className="mt-8 flex gap-4">
                <Link to="/historia" className="btn-primary">
                  <span>Historia Kamili</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>

            {/* Image grid */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 gap-4"
            >
              {['Historia', 'Ibada', 'Jamii', 'Vijana'].map((label, i) => (
                <motion.div
                  key={label}
                  whileHover={{ scale: 1.03, rotate: i % 2 === 0 ? 1 : -1 }}
                  transition={{ duration: 0.3 }}
                  className={`relative overflow-hidden rounded-2xl ${i === 0 ? 'row-span-2' : ''}`}
                  style={{ aspectRatio: i === 0 ? '1/2' : '1/1' }}
                >
                  <div className="absolute inset-0 bg-card-gradient" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white/20" style={{ fontFamily: 'var(--font-display)' }}>
                      {label}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="glass rounded-lg px-3 py-1.5 text-xs font-medium text-white">
                      {label}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PROGRAMS ── */}
      <section className="py-20 bg-section-gradient">
        <div className="section-container">
          <SectionHeader
            tag="Programu"
            title={t('pages:home.programs')}
            subtitle={t('pages:home.programsSubtitle')}
            centered
          />
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {featuredPrograms.map((prog, i) => (
              <motion.div
                key={prog.id}
                variants={fadeUpVariant}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className="card-base group cursor-pointer overflow-hidden"
              >
                <div className="relative h-44 overflow-hidden rounded-xl mb-4 bg-card-gradient flex items-center justify-center">
                  <span className="text-xl font-bold text-white/20" style={{ fontFamily: 'var(--font-display)' }}>
                    {prog.title[lang]}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-5">
                  <div className="tag mb-3">{prog.category}</div>
                  <h3 className="text-white font-semibold text-lg mb-2" style={{ fontFamily: 'var(--font-display)' }}>
                    {prog.title[lang]}
                  </h3>
                  <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-muted)' }}>
                    {prog.description[lang].substring(0, 100)}...
                  </p>
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                    <Clock size={12} style={{ color: 'var(--color-accent-400)' }} />
                    <span>{prog.schedule[lang]}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/programu" className="btn-primary inline-flex items-center gap-2">
              <span>{t('cta.allPrograms')}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── UPCOMING EVENTS ── */}
      <section style={{ backgroundColor: 'var(--color-primary-900)' }} className="py-20">
        <div className="section-container">
          <SectionHeader
            tag="Matukio"
            title={t('pages:home.upcoming')}
            subtitle={t('pages:home.upcomingSubtitle')}
          />
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {upcomingEvents.map((event, i) => (
              <motion.div
                key={event.id}
                variants={fadeUpVariant}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className="card-base overflow-hidden group"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="glass rounded-xl p-3 text-center min-w-[56px]"
                      style={{ borderColor: 'rgba(124,58,237,0.2)' }}>
                      <div className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                        {new Date(event.date).getDate()}
                      </div>
                      <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-accent-400)' }}>
                        {new Date(event.date).toLocaleString('sw', { month: 'short' })}
                      </div>
                    </div>
                    <span className="tag">{event.category}</span>
                  </div>
                  <h3 className="text-white font-semibold text-base mb-2">{event.title[lang]}</h3>
                  <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>
                    {event.description[lang]}
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                      <Clock size={12} style={{ color: 'var(--color-accent-400)' }} />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
                      <MapPin size={12} style={{ color: 'var(--color-accent-400)' }} />
                      <span>{event.location[lang]}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── JOIN CTA ── */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(135deg, var(--color-accent-950) 0%, var(--color-primary-800) 50%, var(--color-primary-900) 100%)',
        }} />
        <div className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="section-container relative z-10 text-center"
        >
          <div className="tag mb-6 mx-auto w-fit">Jiunge Nasi</div>
          <h2 className="section-title text-white mb-4">
            {t('pages:home.joinCommunity')}
          </h2>
          <p className="section-subtitle mx-auto text-center mb-10" style={{ color: 'var(--color-accent-300)' }}>
            {t('pages:home.joinText')}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/mawasiliano" className="btn-primary">
              <Users size={18} />
              <span>{t('cta.joinUs')}</span>
            </Link>
            <Link to="/habari" className="btn-outline">
              <span>{t('pages:home.viewOldBroadcasts')}</span>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  )
}

/* ── Reusable sub-components ── */

function SectionHeader({ tag, title, subtitle, centered = false }: {
  tag: string; title: string; subtitle: string; centered?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={centered ? 'text-center' : ''}
    >
      <div className={`tag mb-4 ${centered ? 'mx-auto w-fit' : ''}`}>{tag}</div>
      <h2 className="section-title text-white mb-3">{title}</h2>
      <div className={`divider-accent ${centered ? 'mx-auto' : ''}`} />
      <p className={`section-subtitle mt-4 ${centered ? 'mx-auto' : ''}`}>{subtitle}</p>
    </motion.div>
  )
}

function NewsCard({ item, lang, index }: { item: typeof mockNews[0]; lang: Language; index: number }) {
  return (
    <motion.article
      variants={fadeUpVariant}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      custom={index}
      className="card-base overflow-hidden group cursor-pointer"
    >
      <Link to={`/habari/${item.id}`}>
        {/* Image */}
        <div className="relative h-44 overflow-hidden bg-card-gradient flex items-center justify-center">
          <span className="text-white/20 font-bold text-xl" style={{ fontFamily: 'var(--font-display)' }}>
            {item.category}
          </span>
          {item.featured && (
            <div className="absolute top-3 left-3">
              <span className="badge-live text-[10px]">{item.category.toUpperCase()}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <span className="flex items-center gap-2 text-white text-sm font-medium">
              <Play size={14} /> Soma Zaidi
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="tag">{item.category}</span>
            <span className="text-xs" style={{ color: 'var(--color-surface-500)' }}>
              {new Date(item.publishedAt).toLocaleDateString('sw-KE')}
            </span>
          </div>
          <h3 className="text-white font-semibold text-base mb-2 leading-snug group-hover:text-accent-400 transition-colors"
            style={{ fontFamily: 'var(--font-display)' }}>
            {item.title[lang]}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            {item.excerpt[lang].substring(0, 90)}...
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs font-medium"
            style={{ color: 'var(--color-accent-400)' }}>
            Soma Zaidi <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
