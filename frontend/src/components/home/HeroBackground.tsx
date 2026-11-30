import { objectPosition } from '../../utils/heroImages'
import type { HeroImage } from '../../utils/heroImages'
import { useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// ── HeroSlider ────────────────────────────────────────────────────────────────

interface SliderProps {
  images: HeroImage[]
  interval?: number   // seconds
  transition?: 'fade' | 'slide'
}

export function HeroSlider({ images, interval = 5, transition = 'fade' }: SliderProps) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (images.length <= 1) return
    const id = setInterval(
      () => setCurrent(c => (c + 1) % images.length),
      interval * 1000
    )
    return () => clearInterval(id)
  }, [images.length, interval])

  const fadeVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit:    { opacity: 0 },
  }

  const slideVariants = {
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit:    { opacity: 0, x: '-100%' },
  }

  const variants = transition === 'slide' ? slideVariants : fadeVariants

  return (
    <div className="absolute inset-0 overflow-hidden">
      <AnimatePresence mode="sync">
        <motion.img
          key={current}
          src={images[current].url}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ scale: 1.04, objectPosition: objectPosition(images[current]) }}
          variants={variants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        />
      </AnimatePresence>

      {/* Dot indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="w-2 h-2 rounded-full transition-all duration-300"
              style={{
                background: i === current ? 'var(--color-accent-400)' : 'rgba(255,255,255,0.35)',
                width: i === current ? '24px' : '8px',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── HeroVideo ─────────────────────────────────────────────────────────────────

interface VideoProps {
  url: string
  fallbackImage?: string
}

export function HeroVideo({ url, fallbackImage }: VideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState(false)

  // Handle both uploaded files and external URLs
  const src = url.startsWith('/media/') || url.startsWith('http')
    ? url
    : null

  if (!src || error) {
    return fallbackImage ? (
      <img
        src={fallbackImage}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
    ) : null
  }

  return (
    <video
      ref={videoRef}
      className="absolute inset-0 w-full h-full object-cover object-center"
      autoPlay
      muted
      loop
      playsInline
      onError={() => setError(true)}
      poster={fallbackImage}
    >
      <source src={src} />
    </video>
  )
}
