import { flatKeys } from './flatKeys'

for (const ns of ['common', 'pages', 'admin']) {
  test(`${ns}: sw and en have the same keys`, async () => {
    const sw = (await import(`../i18n/locales/sw/${ns}.json`)).default
    const en = (await import(`../i18n/locales/en/${ns}.json`)).default
    expect(flatKeys(en).sort()).toEqual(flatKeys(sw).sort())
  })
}
