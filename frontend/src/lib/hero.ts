import type { HeroImage } from '../utils/heroImages'

export type TextPosition = 'left' | 'center' | 'right'
export const TEXT_POSITIONS: TextPosition[] = ['left', 'center', 'right']

export function textPosition(value: unknown): TextPosition {
  return value === 'center' || value === 'right' ? value : 'left'
}

function clampPercent(n: number) {
  return Math.min(100, Math.max(0, Math.round(n)))
}

/** Where on the photo a click landed, as the focus point that stays in view (percent). */
export function focusFromPoint(x: number, y: number, width: number, height: number) {
  return { focus_x: clampPercent((100 * x) / (width || 1)), focus_y: clampPercent((100 * y) / (height || 1)) }
}

const STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5],
}

/** Arrow keys move the focus point by 5; any other key gives null. */
export function nudgeFocus(img: HeroImage, key: string): HeroImage | null {
  const step = STEPS[key]
  if (!step) return null
  return { ...img, focus_x: clampPercent(img.focus_x + step[0]), focus_y: clampPercent(img.focus_y + step[1]) }
}

/** The darkening over the photo is strongest behind the words: right-hand words darken from the right. */
export function overlayAngle(position: TextPosition): number {
  return position === 'right' ? 225 : 135
}

/** Preview boxes draw the hero at a real screen width, then shrink it. */
export const PREVIEW = { computer: { width: 1280, height: 720 }, phone: { width: 390, height: 780 } }
