import { act, renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import i18n from '../i18n'
import type { PairSpec } from '../lib/bilingual'
import { useBilingualForm } from './useBilingualForm'

const pairs: PairSpec[] = [
  { name: 'title', labelKey: 'x', kind: 'line', required: true },
  { name: 'content', labelKey: 'y', kind: 'rich', required: true },
]

function setup(translate = vi.fn().mockResolvedValue('EN')) {
  void i18n.changeLanguage('sw')
  const hook = renderHook(() =>
    useBilingualForm({ title_sw: '', title_en: '', content_sw: '', content_en: '' }, pairs, { translate }))
  return { ...hook, translate }
}

test('writing language starts as the screen language', () => {
  expect(setup().result.current.writeLang).toBe('sw')
})

test('clears checked when any paired field changes', () => {
  const { result } = setup()
  act(() => result.current.setChecked(true))
  act(() => result.current.set('title_en', 'x'))
  expect(result.current.checked).toBe(false)
})

test('fillOther writes translation into the other language', async () => {
  const { result, translate } = setup()
  act(() => result.current.set('title_sw', 'Habari'))
  await act(() => result.current.fillOther('title'))
  expect(result.current.values.title_en).toBe('EN')
  expect(translate).toHaveBeenCalledWith('Habari', 'sw', 'en', 'text')
})

test('fillOther does not overwrite text staff typed', async () => {
  const { result, translate } = setup()
  act(() => result.current.set('title_sw', 'Habari'))
  act(() => result.current.set('title_en', 'My own words'))
  await act(() => result.current.fillOther('title'))
  expect(translate).not.toHaveBeenCalled()
  expect(result.current.values.title_en).toBe('My own words')
})

test('fillOther may refresh its own earlier translation', async () => {
  const translate = vi.fn().mockResolvedValueOnce('First').mockResolvedValueOnce('Second')
  const { result } = setup(translate)
  act(() => result.current.set('title_sw', 'Habari'))
  await act(() => result.current.fillOther('title'))
  act(() => result.current.set('title_sw', 'Habari njema'))
  await act(() => result.current.fillOther('title'))
  expect(result.current.values.title_en).toBe('Second')
})

test('translate failure sets translateError and keeps values', async () => {
  const translate = vi.fn().mockRejectedValue({ response: { status: 429, data: { detail: { code: 'translation_quota' } } } })
  const { result } = setup(translate)
  act(() => result.current.set('title_sw', 'Habari'))
  await act(() => result.current.fillOther('title'))
  expect(result.current.translateError).toBe('errors.translateQuota')
  expect(result.current.values.title_en).toBe('')
})

test('rich fields are translated as html', async () => {
  const { result, translate } = setup()
  act(() => result.current.set('content_sw', '<p>Habari</p>'))
  await act(() => result.current.fillOther('content'))
  expect(translate).toHaveBeenCalledWith('<p>Habari</p>', 'sw', 'en', 'html')
})

test('publish state follows the values and the tick', async () => {
  const { result } = setup()
  expect(result.current.publishState.reason).toBe('missing')
  act(() => { result.current.set('title_sw', 'A'); result.current.set('title_en', 'B') })
  act(() => { result.current.set('content_sw', 'C'); result.current.set('content_en', 'D') })
  expect(result.current.publishState.reason).toBe('unchecked')
  act(() => result.current.setChecked(true))
  expect(result.current.publishState.ok).toBe(true)
})
