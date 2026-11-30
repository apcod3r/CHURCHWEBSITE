import { expect, test } from 'vitest'
import { canPublish, isBlank, missingPairs, otherLang } from './bilingual'
import type { PairSpec } from './bilingual'

const title: PairSpec = { name: 'title', labelKey: 'x', kind: 'line', required: true }
const series: PairSpec = { name: 'series', labelKey: 'y', kind: 'line' }

test('canPublish needs both sides and the tick', () => {
  expect(canPublish({ title_sw: 'A', title_en: '' }, [title], true)).toEqual({ ok: false, reason: 'missing', missing: ['title'] })
  expect(canPublish({ title_sw: 'A', title_en: 'B' }, [title], false).reason).toBe('unchecked')
  expect(canPublish({ title_sw: 'A', title_en: 'B' }, [title], true).ok).toBe(true)
})

test('empty paragraph counts as blank', () => expect(isBlank('<p>&nbsp;</p>')).toBe(true))

test('an optional pair is only missing when one side is filled', () => {
  expect(missingPairs({ title_sw: 'A', title_en: 'B' }, [title, series])).toEqual([])
  expect(missingPairs({ title_sw: 'A', title_en: 'B', series_sw: 'S' }, [title, series])).toEqual(['series'])
})

test('otherLang', () => {
  expect(otherLang('sw')).toBe('en')
  expect(otherLang('en')).toBe('sw')
})
