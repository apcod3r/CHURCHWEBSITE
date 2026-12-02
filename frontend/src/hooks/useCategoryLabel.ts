import { useTranslation } from 'react-i18next'

export type CategoryKind = 'news' | 'events' | 'programs' | 'gallery'

/** Turns a stored category code ("matukio") into its name in the visitor's language ("Events"). */
export function useCategoryLabel() {
  const { t } = useTranslation('common')
  return (kind: CategoryKind, value: unknown): string => {
    const code = String(value ?? '')
    if (!code) return ''
    return t(`categories.${kind}.${code.toLowerCase()}`, { defaultValue: code })
  }
}
