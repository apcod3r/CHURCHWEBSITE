import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { adminService } from '../../../services/admin.service'
import EventsAdmin from './EventsAdmin'

vi.mock('../../../services/admin.service', () => ({
  adminService: { list: vi.fn(), get: vi.fn(), save: vi.fn(), remove: vi.fn() },
}))
vi.mock('../../../services/content.service', () => ({ mediaService: { upload: vi.fn() } }))

const ev = (over: Record<string, unknown>) => ({
  id: 1, title_sw: 'Ibada', title_en: 'Service', description_sw: 'd', description_en: 'd',
  location_sw: 'Mbeya', location_en: 'Mbeya', date: '2026-12-24', time: '10:00', category: 'ibada',
  image: null, featured: false, published: true, ...over,
})

beforeEach(() => {
  vi.mocked(adminService.list).mockReset().mockResolvedValue([
    ev({ id: 1, title_sw: 'Ibada ya Krismasi', date: '2099-12-24' }),
    ev({ id: 2, title_sw: 'Mkutano wa Mwaka Jana', date: '2020-01-10' }),
  ])
  vi.mocked(adminService.save).mockReset().mockResolvedValue(ev({ id: 9 }))
  vi.mocked(adminService.remove).mockReset().mockResolvedValue(undefined)
})

test('past events show "Already happened" meta', async () => {
  renderWithProviders(<EventsAdmin />)
  const past = (await screen.findByText('Mkutano wa Mwaka Jana')).closest('.a-row') as HTMLElement
  expect(past.textContent).toContain('Limeshapita')
  const coming = screen.getByText('Ibada ya Krismasi').closest('.a-row') as HTMLElement
  expect(coming.textContent).not.toContain('Limeshapita')
})

test('publish needs both languages', async () => {
  const user = userEvent.setup()
  renderWithProviders(<EventsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Tukio/ }))
  await user.type(screen.getByLabelText('Jina la tukio (Kiswahili)'), 'Ibada ya Vijana')
  expect(screen.getByRole('button', { name: 'Chapisha sasa' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('events', null, expect.objectContaining({
    title_sw: 'Ibada ya Vijana', published: false, category: 'ibada', image: null,
  }))
})

test('remove with undo', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  renderWithProviders(<EventsAdmin />)
  const row = (await screen.findByText('Ibada ya Krismasi')).closest('.a-row') as HTMLElement
  await user.click(row.querySelector('.a-btn-danger') as HTMLElement)
  await user.click(screen.getByRole('button', { name: 'Ndiyo, ondoa' }))
  await user.click(screen.getByRole('button', { name: 'Rudisha' }))
  await act(async () => { vi.advanceTimersByTime(10_000) })
  expect(adminService.remove).not.toHaveBeenCalled()
  expect(screen.getByText('Ibada ya Krismasi')).toBeInTheDocument()
  vi.useRealTimers()
})
