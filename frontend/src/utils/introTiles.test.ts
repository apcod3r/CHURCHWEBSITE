import { describe, expect, it } from 'vitest'
import { pickIntroTiles } from './introTiles'

describe('pickIntroTiles', () => {
  it('uses an album of the matching category, then fills the rest with unused pictures', () => {
    const tiles = pickIntroTiles([
      { category: 'vijana', cover_image: '/y.jpg', photos: [{ url: '/y1.jpg' }] },
      { category: 'ibada', cover_image: '', photos: [{ url: '/w1.jpg' }, { url: '/w2.jpg' }] },
    ])
    expect(tiles.map((t) => t.key)).toEqual(['history', 'worship', 'community', 'youth'])
    expect(tiles.find((t) => t.key === 'worship')?.image).toBe('/w1.jpg')
    expect(tiles.find((t) => t.key === 'youth')?.image).toBe('/y.jpg')
    const images = tiles.map((t) => t.image)
    expect(new Set(images).size).toBe(4) // no picture shown twice
  })

  it('leaves tiles without a picture when the library is empty', () => {
    expect(pickIntroTiles([]).every((t) => t.image === undefined)).toBe(true)
  })
})
