/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Play, ChevronDown, Sparkles, BookOpen } from 'lucide-react'
import { heroImages, objectPosition } from '../../utils/heroImages'
import { HeroSlider, HeroVideo } from './HeroBackground'
import { PREVIEW, overlayAngle, textPosition } from '../../lib/hero'
import type { TextPosition } from '../../lib/hero'

const EASE_SPRING = [0.22, 1, 0.36, 1] as [number, number, number, number]

const fadeUpVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: EASE_SPRING },
  }),
}

/** Left is the look the site has always had; centre and right move the words, not the verse. */
const ALIGN: Record<TextPosition, { block: string; subtitle: string; buttons: string }> = {
  left: { block: '', subtitle: '', buttons: '' },
  center: { block: 'text-center', subtitle: ' mx-auto', buttons: ' justify-center' },
  right: { block: 'text-right', subtitle: ' ml-auto', buttons: ' justify-end' },
}

/** The title size the public page would use at this screen width (clamp(2.5rem, 6vw, 4.5rem)). */
function titleSize(width: number) {
  return `${Math.min(72, Math.max(40, width * 0.06))}px`
}

/**
 * The top of the home page: photo or video, the verse of the day, the church name and buttons.
 * Used by the home page and, with `preview`, by the Front Page editor (no scrolling effects).
 */
export default function HeroView({ hero, lang, preview }: {
  hero?: Record<string, unknown>; lang: string; preview?: 'computer' | 'phone'
}) {
  const { t } = useTranslation(['common', 'pages'])
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const heroData = hero

  // Parse hero settings with sensible fallbacks
  const bgType: string = (heroData as any)?.bg_type ?? 'single'
  const bgImages = heroImages((heroData as any)?.bg_images)
  const overlayOpacity: number = (heroData as any)?.overlay_opacity ?? 0.75
  const overlayColor: string = (heroData as any)?.overlay_color ?? '#020817'
  const todayVerse = (heroData as any)?.today_verse ?? null
  const position = textPosition(heroData?.text_position)
  // Words cleared in the admin are not shown; words never set fall back to the usual ones.
  const tagline: string = (heroData as any)?.[`tagline_${lang}`] ?? t('pages:home.heroTagline')
  const subtitle: string = (heroData as any)?.[`subtitle_${lang}`] ?? t('pages:home.heroSubtitle')
  const btn1: string = (heroData as any)?.[`btn1_label_${lang}`] ?? (lang === 'sw' ? 'Huduma Zetu' : 'Our Ministries')
  const btn2: string = (heroData as any)?.[`btn2_label_${lang}`] ?? (lang === 'sw' ? 'Tazama Mahubiri' : 'Watch Sermons')

  return (
      <section ref={heroRef} className={`keep-dark relative ${preview ? '' : 'min-h-screen '}flex items-center overflow-hidden`}
        style={preview ? { minHeight: PREVIEW[preview].height } : undefined}>

        {/* ── Background layer ── */}
        {bgType === 'video' && (heroData as any)?.bg_video_url ? (
          <HeroVideo
            url={(heroData as any).bg_video_url}
            fallbackImage="https://www.emct.or.tz/img/JENGO.jpg"
          />
        ) : bgType === 'slider' && bgImages.length > 0 ? (
          <HeroSlider
            images={bgImages}
            interval={(heroData as any)?.slider_interval ?? 5}
            transition={(heroData as any)?.slider_transition ?? 'fade'}
          />
        ) : (
          <motion.div className="absolute inset-0" style={{ y: preview ? 0 : heroY, scale: 1.08 }}>
            <img
              src={bgImages[0]?.url ?? 'https://www.emct.or.tz/img/JENGO.jpg'}
              alt={t('pages:home.heroAlt')}
              className="w-full h-full object-cover"
              style={{ objectPosition: objectPosition(bgImages[0]) }}
              loading="eager"
            />
          </motion.div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0" style={{
          background: `linear-gradient(${overlayAngle(position)}deg, ${overlayColor}e0 0%, ${overlayColor}b0 45%, rgba(76,29,149,0.45) 100%)`,
          opacity: overlayOpacity,
        }} />
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(135deg, rgba(2,8,23,0.20) 0%, rgba(5,15,39,0.10) 45%, rgba(76,29,149,0.20) 100%)',
        }} />

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, var(--color-primary-800))' }} />

        {/* Scanline texture */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.4) 2px, rgba(255,255,255,0.4) 4px)' }} />

        {/* Accent glows */}
        <div className="absolute -top-1/4 -right-1/4 w-[700px] h-[700px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-1/4 -left-1/4 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.10) 0%, transparent 70%)' }} />

        {/* ── Hero content ── */}
        <motion.div
          style={preview ? undefined : { y: heroY, opacity: heroOpacity }}
          className="relative z-10 w-full py-32 pt-40"
        >
          <div className="hero-container">

            {/* 1. Daily Scripture */}
            {todayVerse && (
              <motion.div
                variants={fadeUpVariant} initial="hidden" animate="visible" custom={0}
                className="glass-purple rounded-2xl px-8 py-7 mb-10 max-w-2xl mx-auto text-center"
              >
                <p className="text-xs uppercase tracking-widest mb-3 flex items-center justify-center gap-2"
                  style={{ color: 'var(--color-gold-400)', fontFamily: 'var(--font-ui)' }}>
                  <BookOpen size={12} />
                  {lang === 'sw' ? 'Neno la Leo' : "Today's Scripture"}
                </p>
                <blockquote className="text-xl italic leading-relaxed text-white mb-3"
                  style={{ fontFamily: 'var(--font-display)' }}>
                  "{lang === 'sw' ? todayVerse.verse_sw : todayVerse.verse_en}"
                </blockquote>
                <p className="font-semibold text-sm"
                  style={{ color: 'var(--color-accent-300)', fontFamily: 'var(--font-ui)' }}>
                  — {lang === 'sw' ? todayVerse.reference_sw : todayVerse.reference_en}
                </p>
                {todayVerse.reflection_sw && (
                  <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                    {lang === 'sw' ? todayVerse.reflection_sw : todayVerse.reflection_en}
                  </p>
                )}
              </motion.div>
            )}

            {/* Divider */}
            <motion.div
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={1}
              className="flex items-center gap-4 mb-10 max-w-2xl mx-auto"
            >
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.12)' }} />
              <div className="w-2 h-2 rounded-full" style={{ background: 'var(--color-gold-400)' }} />
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.12)' }} />
            </motion.div>

            <div data-position={position} className={ALIGN[position].block}>
            {/* 2. Tagline chip */}
            {tagline && (
            <motion.div
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={2}
              className="inline-flex items-center gap-2 mb-8"
            >
              <div className="glass-purple rounded-full px-4 py-2 flex items-center gap-2">
                <Sparkles size={14} style={{ color: 'var(--color-accent-400)' }} />
                <span className="text-xs font-semibold tracking-widest uppercase"
                  style={{ color: 'var(--color-accent-400)', fontFamily: 'var(--font-ui)' }}>
                  {tagline}
                </span>
              </div>
            </motion.div>
            )}

            {/* 3. Church name */}
            <motion.h1
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={3}
              className="section-title text-white mb-6"
              style={{ fontFamily: 'var(--font-display)', fontSize: preview ? titleSize(PREVIEW[preview].width) : 'clamp(2.5rem, 6vw, 4.5rem)' }}
            >
              {((heroData as any)?.[`church_name_${lang}`] ?? t('pages:home.heroTitle')).split('\n').map((line: string, i: number) => (
                <span key={i} className="block">
                  {i === 1 ? <span className="text-gradient-accent">{line}</span> : line}
                </span>
              ))}
            </motion.h1>

            {/* 4. Subtitle */}
            {subtitle && (
            <motion.p
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={4}
              className={`section-subtitle text-lg mb-10 max-w-2xl${ALIGN[position].subtitle}`}
            >
              {subtitle}
            </motion.p>
            )}

            {/* 5. CTA buttons */}
            <motion.div
              variants={fadeUpVariant} initial="hidden" animate="visible" custom={5}
              className={`flex flex-wrap gap-4${ALIGN[position].buttons}`}
            >
              {btn1 && (
              <Link
                to={(heroData as any)?.btn1_href ?? '/programu'}
                className="btn-primary"
              >
                <span>{btn1}</span>
                <ArrowRight size={16} />
              </Link>
              )}
              {btn2 && (
              <Link
                to={(heroData as any)?.btn2_href ?? '/media'}
                className="btn-outline"
              >
                <Play size={16} />
                <span>{btn2}</span>
              </Link>
              )}
            </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-xs tracking-widest uppercase" style={{ color: 'var(--color-surface-500)' }}>
            {lang === 'sw' ? 'Sogeza Chini' : 'Scroll Down'}
          </span>
          <ChevronDown size={18} style={{ color: 'var(--color-surface-500)' }} />
        </motion.div>
      </section>
  )
}
