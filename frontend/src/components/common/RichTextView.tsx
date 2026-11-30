/**
 * Showing formatted text from the admin's editor. The server has already cleaned it
 * (backend/app/core/html.py allows only p, br, strong, em, h2, h3, lists, links and
 * pictures), so it can be shown as HTML. Older plain text keeps its line breaks.
 */

export default function RichTextView({ html, className = '' }: { html: string; className?: string }) {
  return (
    <div className={`prose-church whitespace-pre-line ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }} />
  )
}
