/**
 * Showing formatted text from the admin's editor. The server has already cleaned it
 * (backend/app/core/html.py allows only p, br, strong, em, h2, h3, lists, links and
 * pictures), so it can be shown as HTML. Older plain text keeps its line breaks.
 */

export function RichTextView({ html, className = '' }: { html: string; className?: string }) {
  return (
    <div className={`prose-church whitespace-pre-line ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }} />
  )
}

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
