import { screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { leadersService } from '../../services/content.service'
import Utawala from './Utawala'

vi.mock('../../services/content.service', () => ({
  leadersService: { list: vi.fn() },
}))

class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
vi.stubGlobal('IntersectionObserver', IO)

const leader = (over: Record<string, unknown>) => ({
  id: 1, name: 'X', role_sw: 'Askofu', role_en: 'Bishop', bio_sw: 'Wasifu', bio_en: 'Bio',
  is_active: true, is_former: false, sort_order: 0, image: null, ...over,
})

test('Utawala excludes former leaders', async () => {
  vi.mocked(leadersService.list).mockResolvedValue([
    leader({ id: 1, name: 'Askofu wa Zamani', is_former: true }),
    leader({ id: 2, name: 'Askofu wa Sasa', is_former: false }),
  ])
  renderWithProviders(<Utawala />)
  expect((await screen.findAllByText('Askofu wa Sasa')).length).toBeGreaterThan(0)
  expect(screen.queryByText('Askofu wa Zamani')).not.toBeInTheDocument()
})

test('Utawala asks for the public list only', async () => {
  vi.mocked(leadersService.list).mockResolvedValue([])
  renderWithProviders(<Utawala />)
  await vi.waitFor(() => expect(leadersService.list).toHaveBeenCalled())
  const arg = vi.mocked(leadersService.list).mock.calls[0][0] as { include_drafts?: boolean } | undefined
  expect(arg?.include_drafts ?? false).toBe(false)
})

test('Utawala shows no made-up governance documents', async () => {
  vi.mocked(leadersService.list).mockResolvedValue([])
  renderWithProviders(<Utawala />)
  await vi.waitFor(() => expect(leadersService.list).toHaveBeenCalled())
  expect(screen.queryByText(/2\.4 MB/)).not.toBeInTheDocument()
  expect(screen.queryByText('Kanuni za Utawala')).not.toBeInTheDocument()
})
