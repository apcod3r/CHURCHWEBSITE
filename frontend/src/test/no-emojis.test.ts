/** The owner asked for no emojis anywhere in the interface (headings, buttons, copy). */
const sources = import.meta.glob<string>(
  ['../pages/**/*.tsx', '../components/**/*.tsx', '../i18n/**/*.{ts,json}', '../App.tsx', '../../index.html',
    '!../**/*.test.tsx'],
  { query: '?raw', import: 'default', eager: true },
)

// Pictographs, dingbats (✎ ✕ ✓), flags, and symbols that phones draw as emoji (▶ ★ ❤).
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{25B6}\u{25C0}]|\u{FE0F}/u

test('no emojis in the interface', () => {
  const found = Object.entries(sources).flatMap(([path, src]) =>
    src.split('\n').flatMap((line, i) => (EMOJI.test(line) ? [`${path}:${i + 1}: ${line.trim()}`] : [])),
  )
  expect(found, `Emojis found:\n${found.join('\n')}`).toEqual([])
})
