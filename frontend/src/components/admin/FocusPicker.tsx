import type { KeyboardEvent, MouseEvent } from 'react'
import type { HeroImage } from '../../utils/heroImages'
import { focusFromPoint, nudgeFocus } from '../../lib/hero'

/** A photo you click (or move with the arrow keys) to choose the part that must stay in view. */
export default function FocusPicker({ image, label, onChange }: { image: HeroImage; label: string; onChange(next: HeroImage): void }) {
  function pick(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    onChange({ ...image, ...focusFromPoint(e.clientX - r.left, e.clientY - r.top, r.width, r.height) })
  }
  function key(e: KeyboardEvent<HTMLDivElement>) {
    const next = nudgeFocus(image, e.key)
    if (next) { e.preventDefault(); onChange(next) }
  }
  return (
    <div role="button" tabIndex={0} aria-label={label} className="a-focus" onClick={pick} onKeyDown={key}>
      <img src={image.url} alt="" draggable={false} />
      <span className="a-focus-ring" style={{ left: `${image.focus_x}%`, top: `${image.focus_y}%` }} aria-hidden="true" />
    </div>
  )
}
