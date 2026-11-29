import pending from './i18n-pending.json'

/** Brand names that are the same in both languages. */
export const ALLOWLIST = ['WhatsApp', 'Facebook', 'YouTube', 'Instagram', 'FM']

const JSX_TEXT = />\s*[^<>{}\s][^<>{}]*[A-Za-z]{2,}[^<>{}]*</g
const ATTR_TEXT = /(placeholder|title|alt|aria-label|label)="[^"]*[A-Za-z]{2,}[^"]*"/g

// Keys look like "../pages/public/Home.tsx"; normalise to "pages/public/Home.tsx".
const sources = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(['../pages/**/*.tsx', '../components/**/*.tsx', '!../**/*.test.tsx'], {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ).map(([key, src]) => [key.replace(/^\.\.\//, ''), src]),
)

function isAllowed(text: string): boolean {
  let rest = text
  for (const word of ALLOWLIST) rest = rest.split(word).join('')
  return !/[A-Za-z]{2,}/.test(rest)
}

function findings(src: string): string[] {
  const jsx = [...src.matchAll(JSX_TEXT)]
    .map((m) => m[0])
    .filter((hit) => !isAllowed(hit.slice(1, -1).trim()))
  // Judge an attribute by its value only, so aria-label="WhatsApp" is allowed.
  const attrs = [...src.matchAll(ATTR_TEXT)]
    .map((m) => m[0])
    .filter((hit) => !isAllowed(hit.slice(hit.indexOf('"') + 1, -1)))
  return [...jsx, ...attrs]
}

test('no hardcoded user-visible text outside the pending list', () => {
  const skip = new Set<string>(pending)
  const problems = Object.entries(sources)
    .filter(([path]) => !skip.has(path))
    .flatMap(([path, src]) => findings(src).map((text) => `${path}: ${text.trim()}`))
  expect(problems, `Hardcoded text found:\n${problems.join('\n')}`).toEqual([])
})

test('pending list only names files that exist', () => {
  const missing = (pending as string[]).filter((path) => !(path in sources))
  expect(missing).toEqual([])
})
