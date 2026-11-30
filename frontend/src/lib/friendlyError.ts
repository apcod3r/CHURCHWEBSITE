/**
 * Turn any error from the server into the key of a plain sentence (admin namespace),
 * so staff never see codes or technical words.
 */
type HttpError = { response?: { status?: number; data?: { detail?: { code?: string } | string } }; request?: unknown }

export function friendlyErrorKey(err: unknown): string {
  const e = (err ?? {}) as HttpError
  if (!e.response) return e.request ? 'errors.offline' : 'errors.generic'
  const status = e.response.status
  const detail = e.response.data?.detail
  const code = typeof detail === 'object' && detail ? detail.code : undefined
  if (status === 401) return 'errors.signedOut'
  if (status === 403) return 'errors.notAllowed'
  if (status === 413) return 'errors.fileTooBig'
  if (status === 422 && code === 'missing_translation') return 'errors.missingTranslation'
  if (status === 429 && code === 'translation_quota') return 'errors.translateQuota'
  if (status === 503 && code === 'translation_unavailable') return 'errors.translateDown'
  if (status === 400 && code === 'wrong_password') return 'errors.wrongPassword'
  return 'errors.generic'
}
