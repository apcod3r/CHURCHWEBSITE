import { act, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import i18n from '../../../i18n'
import swAdmin from '../../../i18n/locales/sw/admin.json'
import { flatKeys } from '../../../test/flatKeys'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { mediaService } from '../../../services/content.service'
import { useBilingualForm } from '../../../hooks/useBilingualForm'
import type { PairSpec } from '../../../lib/bilingual'
import ListPage from './ListPage'
import ItemRow from './ItemRow'
import BilingualEditor from './BilingualEditor'
import PublishBar from './PublishBar'
import RichTextEditor from './RichTextEditor'
import ImagePicker from './ImagePicker'

vi.mock('../../../services/content.service', () => ({
  mediaService: { upload: vi.fn() },
}))

const pairs: PairSpec[] = [
  { name: 'title', labelKey: 'news.fields.title', kind: 'line', required: true },
  { name: 'excerpt', labelKey: 'news.fields.excerpt', kind: 'text', required: true },
]

function useForm(translate = vi.fn().mockResolvedValue('EN')) {
  return useBilingualForm({ title_sw: '', title_en: '', excerpt_sw: '', excerpt_en: '', published: false }, pairs, { translate })
}

beforeEach(() => { void i18n.changeLanguage('sw') })

test('ListPage shows help line and Add button', async () => {
  const onAdd = vi.fn()
  const user = userEvent.setup()
  renderWithProviders(
    <ListPage titleKey="news.title" helpKey="news.help" addLabelKey="news.add" onAdd={onAdd}
      search="" onSearch={() => {}} isLoading={false} error={null} isEmpty={false}>
      <p>orodha</p>
    </ListPage>,
  )
  expect(screen.getByRole('heading', { name: 'Habari' })).toBeInTheDocument()
  expect(screen.getByText('Hapa unaongeza, kubadilisha na kuondoa habari zinazoonekana kwenye tovuti.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /Ongeza Habari Mpya/ }))
  expect(onAdd).toHaveBeenCalled()
})

test('ListPage shows tabs with counts and switches', async () => {
  const onTab = vi.fn()
  const user = userEvent.setup()
  renderWithProviders(
    <ListPage titleKey="news.title" helpKey="news.help" addLabelKey="news.add" onAdd={() => {}}
      tabs={[{ key: 'all', count: 12 }, { key: 'live', count: 9 }, { key: 'draft', count: 3 }]} tab="all" onTab={onTab}
      search="" onSearch={() => {}} isLoading={false} error={null} isEmpty={false}>
      <p>orodha</p>
    </ListPage>,
  )
  await user.click(screen.getByRole('tab', { name: /Bado hazijachapishwa \(3\)/ }))
  expect(onTab).toHaveBeenCalledWith('draft')
})

test('ItemRow buttons are labelled in words', async () => {
  const onEdit = vi.fn()
  const onRemove = vi.fn()
  const user = userEvent.setup()
  renderWithProviders(<ItemRow title="Ibada ya Vijana" meta="Matukio" status="live" onEdit={onEdit} onRemove={onRemove} />)
  await user.click(screen.getByRole('button', { name: /badilisha/i }))
  await user.click(screen.getByRole('button', { name: /ondoa/i }))
  expect(onEdit).toHaveBeenCalled()
  expect(onRemove).toHaveBeenCalled()
  expect(screen.getByText('Inaonekana kwenye tovuti')).toBeInTheDocument()
})

test('BilingualEditor fills the other language and keeps fields editable on 429', async () => {
  const translate = vi.fn().mockRejectedValue({ response: { status: 429, data: { detail: { code: 'translation_quota' } } } })
  const { result } = renderHook(() => useForm(translate))
  const user = userEvent.setup()
  const view = renderWithProviders(<BilingualEditor form={result.current} pairs={pairs} />)
  act(() => result.current.set('title_sw', 'Habari njema'))
  view.rerender(<BilingualEditor form={result.current} pairs={pairs} />)
  await user.click(screen.getAllByRole('button', { name: 'Jaza moja kwa moja' })[0])
  view.rerender(<BilingualEditor form={result.current} pairs={pairs} />)
  expect(screen.getByText(/Tafsiri ya moja kwa moja imefika kikomo cha leo/)).toBeInTheDocument()
  const english = screen.getByLabelText('Kichwa (English)')
  expect(english).not.toBeDisabled()
})

test('BilingualEditor in en shows no Swahili interface words', () => {
  void i18n.changeLanguage('en')
  const { result } = renderHook(() => useForm())
  const { container } = renderWithProviders(<BilingualEditor form={result.current} pairs={pairs} />, { lang: 'en' })
  const swValues = new Set(
    flatKeys(swAdmin).map((k) => k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)?.[p], swAdmin))
      .filter((v): v is string => typeof v === 'string' && v.length > 3),
  )
  const texts = [...container.querySelectorAll('*')].flatMap((el) =>
    [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent?.trim() ?? '')).filter(Boolean)
  const placeholders = [...container.querySelectorAll('[placeholder]')].map((el) => el.getAttribute('placeholder') ?? '')
  expect([...texts, ...placeholders].filter((t) => swValues.has(t))).toEqual([])
})

test('PublishBar disables Publish and names missing fields', () => {
  const { result } = renderHook(() => useForm())
  renderWithProviders(<PublishBar form={result.current} pairs={pairs} visibleField="published" onSave={vi.fn()} saving={false} />)
  expect(screen.getByRole('button', { name: /Chapisha sasa/ })).toBeDisabled()
  expect(screen.getByText(/Kichwa, Muhtasari/)).toBeInTheDocument()
})

test('PublishBar Save draft sends visible=false', async () => {
  const onSave = vi.fn().mockResolvedValue(undefined)
  const user = userEvent.setup()
  const { result } = renderHook(() => useForm())
  renderWithProviders(<PublishBar form={result.current} pairs={pairs} visibleField="published" onSave={onSave} saving={false} />)
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(onSave).toHaveBeenCalledWith(false)
})

test('PublishBar publishes once both languages are filled and checked', async () => {
  const onSave = vi.fn().mockResolvedValue(undefined)
  const user = userEvent.setup()
  const { result } = renderHook(() => useForm())
  act(() => {
    result.current.set('title_sw', 'A'); result.current.set('title_en', 'B')
    result.current.set('excerpt_sw', 'C'); result.current.set('excerpt_en', 'D')
  })
  act(() => result.current.setChecked(true))
  renderWithProviders(<PublishBar form={result.current} pairs={pairs} visibleField="published" onSave={onSave} saving={false} />)
  await user.click(screen.getByRole('button', { name: /Chapisha sasa/ }))
  expect(onSave).toHaveBeenCalledWith(true)
})

test('RichTextEditor toolbar has only bold, italic, heading, list, link, photo', () => {
  renderWithProviders(<RichTextEditor value="<p>Habari</p>" onChange={() => {}} label="Habari kamili" />)
  const names = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)
  expect(names).toEqual(['Herufi nzito', 'Mlalo', 'Kichwa kidogo', 'Orodha', 'Orodha ya namba', 'Kiungo', 'Picha'])
})

test('ImagePicker uploads and shows preview', async () => {
  vi.mocked(mediaService.upload).mockResolvedValue({ filename: 'a.jpg', url: '/media/files/a.jpg', size: 1000 })
  const onChange = vi.fn()
  const user = userEvent.setup()
  const { container } = renderWithProviders(<ImagePicker value="" onChange={onChange} label="Picha" />)
  await user.upload(container.querySelector('input[type=file]') as HTMLInputElement,
    new File(['x'], 'picha.jpg', { type: 'image/jpeg' }))
  expect(onChange).toHaveBeenCalledWith('/media/files/a.jpg')
})

test('ImagePicker shows the photo with change and remove buttons', async () => {
  const onChange = vi.fn()
  const user = userEvent.setup()
  renderWithProviders(<ImagePicker value="/media/files/a.jpg" onChange={onChange} label="Picha" />)
  expect(screen.getByRole('img')).toHaveAttribute('src', '/media/files/a.jpg')
  await user.click(screen.getByRole('button', { name: 'Ondoa picha' }))
  expect(onChange).toHaveBeenCalledWith('')
})
