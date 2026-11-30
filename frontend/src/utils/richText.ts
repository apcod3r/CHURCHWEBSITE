/** Plain-text helpers for formatted text from the admin's editor (shown by components/common/RichTextView). */

/** The words only: tags removed and entities (&amp; …) turned back into characters. */
export function toPlainText(html: string): string {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html.replace(/<\/(p|h2|h3|li)>/g, '</$1> '), 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/** A short plain-text preview for cards, with "..." only when it was cut. */
export function preview(html: string, max: number): string {
  const text = toPlainText(html)
  return text.length > max ? `${text.slice(0, max).trimEnd()}...` : text
}
