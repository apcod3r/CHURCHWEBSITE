import { expect, test } from 'vitest'
import { videoEmbedUrl } from './video'

test.each([
  ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ'],
  ['https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ'],
  ['https://www.youtube.com/live/abcDEF12345?si=x', 'https://www.youtube.com/embed/abcDEF12345'],
  ['https://www.facebook.com/KanisaMbeya/videos/1234567890/',
    'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2FKanisaMbeya%2Fvideos%2F1234567890%2F'],
])('%s is a video', (link, embed) => {
  expect(videoEmbedUrl(link)).toBe(embed)
})

test.each(['https://example.com/watch?v=abc', 'not a link at all'])('%s is not a video', (link) => {
  expect(videoEmbedUrl(link)).toBeNull()
})
