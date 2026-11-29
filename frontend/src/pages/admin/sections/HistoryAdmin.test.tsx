import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { historyService } from '../../../services/content.service'
import HistoryAdmin from './HistoryAdmin'

vi.mock('../../../services/content.service', () => ({
  historyService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  translateText: vi.fn(),
}))

const entry = (over: Record<string, unknown>) => ({
  id: 1, year: 1900, kind: 'growth', title_sw: 'Kichwa', title_en: 'Title',
  description_sw: 'Maelezo', description_en: 'Description', published: true,
  sort_order: 0, image: null, ...over,
})

beforeEach(() => {
  vi.mocked(historyService.list).mockReset().mockResolvedValue([])
  vi.mocked(historyService.create).mockReset().mockResolvedValue({})
})

test('lists entries sorted by year including hidden ones', async () => {
  vi.mocked(historyService.list).mockResolvedValue([
    entry({ id: 1, year: 2000, title_sw: 'Mwaka Elfu Mbili', published: true }),
    entry({ id: 2, year: 1891, title_sw: 'Wamishonari Wafika', published: false }),
  ])
  renderWithProviders(<HistoryAdmin />)
  const first = await screen.findByText('Wamishonari Wafika')
  const second = screen.getByText('Mwaka Elfu Mbili')
  expect(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  const hiddenRow = first.closest('[data-row]') as HTMLElement
  expect(within(hiddenRow).getByText('Imefichwa')).toBeInTheDocument()
  expect(historyService.list).toHaveBeenCalledWith({ include_drafts: true })
})

test('admin labels stay in Swahili when the site is in English', async () => {
  renderWithProviders(<HistoryAdmin />, { lang: 'en' })
  expect(await screen.findByText('Historia ya Kanisa')).toBeInTheDocument()
})

async function openNewForm() {
  const user = userEvent.setup()
  renderWithProviders(<HistoryAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Tukio la Kihistoria/ }))
  return user
}

test('saves a new entry with kind and published', async () => {
  const user = await openNewForm()
  await user.type(screen.getByPlaceholderText('mfano 1891'), '1950')
  await user.selectOptions(screen.getByRole('combobox'), 'growth')
  const titles = screen.getAllByPlaceholderText('Kichwa cha tukio...')
  await user.type(titles[0], 'Shule Yafunguliwa')
  await user.type(titles[1], 'School Opens')
  const texts = screen.getAllByPlaceholderText('Eleza kilichotokea...')
  await user.type(texts[0], 'Maelezo ya shule')
  await user.type(texts[1], 'About the school')
  const toggle = screen.getByText('Onyesha kwenye tovuti').closest('label')!.querySelector('button')!
  await user.click(toggle)
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))

  expect(historyService.create).toHaveBeenCalledTimes(1)
  expect(vi.mocked(historyService.create).mock.calls[0][0]).toMatchObject({
    year: 1950,
    kind: 'growth',
    title_sw: 'Shule Yafunguliwa',
    title_en: 'School Opens',
    description_sw: 'Maelezo ya shule',
    description_en: 'About the school',
    published: true,
  })
})

test('does not save without a year', async () => {
  const user = await openNewForm()
  await user.type(screen.getAllByPlaceholderText('Kichwa cha tukio...')[0], 'Bila Mwaka')
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(historyService.create).not.toHaveBeenCalled()
})
