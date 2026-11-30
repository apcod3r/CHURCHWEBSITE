import { expect, test } from 'vitest'
import { friendlyErrorKey } from './friendlyError'

const res = (status: number, detail?: unknown) => ({ isAxiosError: true, response: { status, data: { detail } } })

test.each([
  ['no response (network)', { isAxiosError: true, request: {} }, 'errors.offline'],
  ['401', res(401), 'errors.signedOut'],
  ['403', res(403), 'errors.notAllowed'],
  ['413', res(413), 'errors.fileTooBig'],
  ['422 missing translation', res(422, { code: 'missing_translation', fields: ['title'] }), 'errors.missingTranslation'],
  ['429 translation quota', res(429, { code: 'translation_quota' }), 'errors.translateQuota'],
  ['503 translation down', res(503, { code: 'translation_unavailable' }), 'errors.translateDown'],
  ['400 wrong password', res(400, { code: 'wrong_password' }), 'errors.wrongPassword'],
  ['anything else', res(500), 'errors.generic'],
  ['not an http error at all', new Error('boom'), 'errors.generic'],
])('%s', (_name, err, key) => {
  expect(friendlyErrorKey(err)).toBe(key)
})
