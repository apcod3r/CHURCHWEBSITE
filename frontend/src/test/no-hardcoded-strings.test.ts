import pending from './i18n-pending.json'

/** Brand names that are the same in both languages. */
export const ALLOWLIST = ['WhatsApp', 'Facebook', 'YouTube', 'Instagram', 'FM',
  // The church's name in the logo is the same in both languages.
  'MORAVIAN', 'Kusini Magharibi', 'Mbeya']

/** Program code the text pattern can catch between a ">" and a "<" (generics, arrows, comparisons). */
const CODE = /^\s*(const|let|type|import|export)\b|[=;{}]|\?\?|&&|\[\]|\breturn\b|\w\.\w|\w\(|\)\s*$/m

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
    .filter((hit) => !CODE.test(hit.slice(1, -1).trim()))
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
