/**
 * Get the bilingual field value from an API record.
 * API uses flat fields: title_sw / title_en, description_sw / description_en, etc.
 */
export function l(obj: Record<string, unknown> | null | undefined, field: string, lang: string): string {
  if (!obj) return ''
  const key = `${field}_${lang}`
  return (obj[key] as string) || (obj[`${field}_sw`] as string) || (obj[`${field}_en`] as string) || ''
}
