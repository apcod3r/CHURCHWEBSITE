/**
 * A YouTube or Facebook video link -> the address that plays it inside a page, or null
 * when the link is not one of those (then the form says so in words).
 */
export function videoEmbedUrl(link: string): string | null {
  let url: URL
  try { url = new URL(link.trim()) } catch { return null }
  const host = url.hostname.replace(/^www\.|^m\./, '')
  const id = (s: string | null | undefined) => (s && /^[\w-]{6,}$/.test(s) ? s : null)

  if (host === 'youtu.be') {
    const v = id(url.pathname.slice(1))
    return v ? `https://www.youtube.com/embed/${v}` : null
  }
  if (host === 'youtube.com') {
    const parts = url.pathname.split('/').filter(Boolean)
    const v = parts[0] === 'watch' ? id(url.searchParams.get('v'))
      : parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'shorts' ? id(parts[1]) : null
    return v ? `https://www.youtube.com/embed/${v}` : null
  }
  if (host === 'facebook.com' && /\/videos\/\d+/.test(url.pathname)) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(`https://www.facebook.com${url.pathname}`)}`
  }
  return null
}
