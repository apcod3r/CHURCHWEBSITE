/** Front-page background photos: each has an address and a focus point (in %) that stays in view. */
export type HeroImage = { url: string; focus_x: number; focus_y: number }

/** Accepts the list in any stored form (JSON text, plain addresses, or photo objects). */
export function heroImages(raw: unknown): HeroImage[] {
  let items: unknown = raw
  if (typeof raw === 'string') {
    try { items = JSON.parse(raw || '[]') } catch { items = [] }
  }
  if (!Array.isArray(items)) return []
  return items.flatMap((i) => {
    if (typeof i === 'string') return [{ url: i, focus_x: 50, focus_y: 50 }]
    if (i && typeof i === 'object' && typeof (i as HeroImage).url === 'string') {
      const img = i as HeroImage
      return [{ url: img.url, focus_x: img.focus_x ?? 50, focus_y: img.focus_y ?? 50 }]
    }
    return []
  })
}

export function objectPosition(img: HeroImage | undefined): string {
  return img ? `${img.focus_x}% ${img.focus_y}%` : '50% 50%'
}
