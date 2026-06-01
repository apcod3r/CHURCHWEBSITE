import { useEffect, useRef, useState } from 'react'
import { useInView } from 'react-intersection-observer'

interface AnimatedNumberProps {
  end: number
  duration?: number
  separator?: string
  suffix?: string
  prefix?: string
}

export default function AnimatedNumber({
  end,
  duration = 2000,
  separator = ',',
  suffix = '',
  prefix = '',
}: AnimatedNumberProps) {
  const [count, setCount] = useState(0)
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.4 })
  const frameRef = useRef<number>(0)
  const startRef = useRef<number | null>(null)

  useEffect(() => {
    if (!inView) return

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp
      const elapsed = timestamp - startRef.current
      const progress = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * end))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      } else {
        setCount(end)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [inView, end, duration])

  const formatted = count.toLocaleString('en').replace(/,/g, separator)

  return (
    <span ref={ref}>
      {prefix}{formatted}{suffix}
    </span>
  )
}
