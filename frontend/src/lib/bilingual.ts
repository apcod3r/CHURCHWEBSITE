/**
 * The one-language writing rules. Staff write in one language; the other is filled in
 * automatically and checked by a person before anything is shown on the website.
 */
export type Lang = 'sw' | 'en'

/** Language names are written in their own language, so each reader recognises theirs. */
export const LANG_NAME: Record<Lang, string> = { sw: 'Kiswahili', en: 'English' }

export function otherLang(l: Lang): Lang {
  return l === 'sw' ? 'en' : 'sw'
}

export type PairSpec = { name: string; labelKey: string; kind: 'line' | 'text' | 'rich'; required?: boolean }

export function isBlank(v: unknown): boolean {
  if (v === null || v === undefined) return true
  return String(v).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim() === ''
}

/** Required pairs missing a side, and optional pairs with only one side filled. */
export function missingPairs(values: Record<string, unknown>, pairs: PairSpec[]): string[] {
  return pairs
    .filter((p) => {
      const sw = isBlank(values[`${p.name}_sw`])
      const en = isBlank(values[`${p.name}_en`])
      return p.required ? sw || en : sw !== en
    })
    .map((p) => p.name)
}

export function canPublish(values: Record<string, unknown>, pairs: PairSpec[], checked: boolean):
  { ok: boolean; reason: 'missing' | 'unchecked' | null; missing: string[] } {
  const missing = missingPairs(values, pairs)
  if (missing.length) return { ok: false, reason: 'missing', missing }
  if (!checked) return { ok: false, reason: 'unchecked', missing: [] }
  return { ok: true, reason: null, missing: [] }
}
