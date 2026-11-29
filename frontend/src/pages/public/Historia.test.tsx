import { screen } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { historyService, leadersService } from '../../services/content.service'
import Historia from './Historia'

vi.mock('../../services/content.service', () => ({
  historyService: { list: vi.fn() },
  leadersService: { list: vi.fn() },
}))

// jsdom has no IntersectionObserver; framer-motion and react-intersection-observer need one.
class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
vi.stubGlobal('IntersectionObserver', IO)

const milestone = (over: Record<string, unknown>) => ({
  id: 1, year: 1900, kind: 'growth',
  title_sw: 'Kichwa', title_en: 'Title', description_sw: 'Maelezo', description_en: 'Description',
  published: true, sort_order: 0, image: null, ...over,
})

const leader = (over: Record<string, unknown>) => ({
  id: 1, name: 'X', role_sw: 'Askofu', role_en: 'Bishop', bio_sw: 'Wasifu', bio_en: 'Bio',
  is_active: true, is_former: false, sort_order: 0, image: null, ...over,
})

beforeEach(() => {
  vi.mocked(historyService.list).mockResolvedValue([])
  vi.mocked(leadersService.list).mockResolvedValue([])
})

test('Historia renders milestones from the API in order', async () => {
  vi.mocked(historyService.list).mockResolvedValue([
    milestone({ id: 1, year: 1891, title_sw: 'Wamishonari Wafika' }),
    milestone({ id: 2, year: 1964, title_sw: 'Uongozi wa Kitanzania' }),
  ])
  renderWithProviders(<Historia />)
  const first = await screen.findByText('Wamishonari Wafika')
  const second = screen.getByText('Uongozi wa Kitanzania')
  expect(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(screen.getByText('1891')).toBeInTheDocument()
})

test('Historia shows the kind label in the page language', async () => {
  vi.mocked(historyService.list).mockResolvedValue([milestone({ kind: 'founding' })])
  const { unmount } = renderWithProviders(<Historia />)
  expect(await screen.findByText('Mwanzo')).toBeInTheDocument()
  expect(screen.queryByText('founding')).not.toBeInTheDocument()
  unmount()
  renderWithProviders(<Historia />, { lang: 'en' })
  expect(await screen.findByText('Founding')).toBeInTheDocument()
})

test('former leaders only on Historia', async () => {
  vi.mocked(leadersService.list).mockResolvedValue([
    leader({ id: 1, name: 'Askofu wa Zamani', is_former: true }),
    leader({ id: 2, name: 'Askofu wa Sasa', is_former: false }),
  ])
  renderWithProviders(<Historia />)
  expect(await screen.findByText('Askofu wa Zamani')).toBeInTheDocument()
  expect(screen.queryByText('Askofu wa Sasa')).not.toBeInTheDocument()
})

test('Historia hides the former leaders section when there are none', async () => {
  vi.mocked(historyService.list).mockResolvedValue([milestone({ title_sw: 'Tukio' })])
  vi.mocked(leadersService.list).mockResolvedValue([leader({ is_former: false })])
  renderWithProviders(<Historia />)
  await screen.findByText('Tukio')
  expect(screen.queryByText('Viongozi Wakuu wa Zamani')).not.toBeInTheDocument()
})

test('Historia shows a plain sentence when the timeline is empty', async () => {
  renderWithProviders(<Historia />)
  expect(await screen.findByText('Bado hakuna matukio ya kihistoria.')).toBeInTheDocument()
})
