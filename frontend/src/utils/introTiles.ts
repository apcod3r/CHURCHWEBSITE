/** The four picture tiles beside "Church Introduction", each with a photo from the
 *  Photo library: an album of the matching category first, otherwise any album not used yet. */
const INTRO_TILES: { key: string; category: string | null }[] = [
  { key: 'history', category: null },
  { key: 'worship', category: 'ibada' },
  { key: 'community', category: 'matukio' },
  { key: 'youth', category: 'vijana' },
]

function albumPicture(album: Record<string, unknown>): string | undefined {
  const photos = (album.photos ?? []) as { url?: string }[]
  return (album.cover_image as string) || photos[0]?.url || undefined
}

export function pickIntroTiles(albums: Record<string, unknown>[]): { key: string; image?: string }[] {
  const used = new Set<string>()
  const take = (image?: string) => { if (image) used.add(image); return image }
  const byCategory = INTRO_TILES.map(({ key, category }) => {
    const album = category ? albums.find((a) => a.category === category && albumPicture(a)) : undefined
    return { key, image: take(album && albumPicture(album)) }
  })
  // Pool of every picture in the library, for tiles whose category has no album yet
  const pool = albums.flatMap((a) => [albumPicture(a), ...((a.photos ?? []) as { url?: string }[]).map((p) => p.url)])
    .filter((u): u is string => !!u)
  return byCategory.map((tile) => {
    if (tile.image) return tile
    const spare = pool.find((u) => !used.has(u))
    return { ...tile, image: take(spare) }
  })
}
