import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import i18n from '../i18n'
import { useCategoryLabel } from './useCategoryLabel'

describe('useCategoryLabel', () => {
  it('names categories in the visitor language and keeps unknown codes as they are', async () => {
    await i18n.changeLanguage('en')
    const { result } = renderHook(() => useCategoryLabel())
    expect(result.current('news', 'matukio')).toBe('Events')
    expect(result.current('gallery', 'ibada')).toBe('Worship')
    expect(result.current('programs', 'Watoto')).toBe('Children')
    expect(result.current('news', 'kitu-kipya')).toBe('kitu-kipya')
    expect(i18n.t('common:common.photoCount', { count: 4 })).toBe('4 photos')
    await i18n.changeLanguage('sw')
    expect(i18n.t('common:categories.news.matukio')).toBe('Matukio')
    expect(i18n.t('common:common.photoCount', { count: 4 })).toBe('picha 4')
  })
})
