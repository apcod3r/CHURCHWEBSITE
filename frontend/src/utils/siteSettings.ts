/** Helpers for showing site settings (contacts, hours, links) on the public site. */

export type SiteSettings = { [key: string]: unknown }

/** Non-empty values joined one per line, or '' when all are empty. */
export function joinLines(...values: unknown[]): string {
  return values.filter((v) => typeof v === 'string' && v.trim()).join('\n')
}

/**
 * Office hours are typed one day-range per line, like "Monday – Friday: 8:00 AM – 5:00 PM".
 * Split each line at its first ": " into a label and the hours; a line without one is all hours.
 */
export function splitHours(text: string): { label: string; hours: string }[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(': ')
      return at > 0 ? { label: line.slice(0, at), hours: line.slice(at + 2) } : { label: '', hours: line }
    })
}

/** "12,500+" -> { value: 12500, suffix: '+' }; null when there is no number in it. */
export function parseCount(text: unknown): { value: number; suffix: string } | null {
  if (typeof text !== 'string') return null
  const match = text.trim().match(/^([\d,.\s]+)(.*)$/)
  if (!match) return null
  const value = Number(match[1].replace(/[,.\s]/g, ''))
  return value > 0 ? { value, suffix: match[2].trim() } : null
}

export function whatsappLink(number: unknown, message?: string): string | null {
  if (typeof number !== 'string' || !number) return null
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
