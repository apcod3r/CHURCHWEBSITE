import { screen } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { siteSettingsService } from '../../services/content.service'
import Media from './Media'

const { empty } = vi.hoisted(() => ({ empty: { items: [], total: 0, page: 1, per_page: 9, pages: 0 } }))

vi.mock('../../services/content.service', () => ({
  siteSettingsService: { get: vi.fn() },
  sermonsService: { list: vi.fn().mockResolvedValue(empty) },
  galleryService: { list: vi.fn().mockResolvedValue(empty), get: vi.fn() },
}))

class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
vi.stubGlobal('IntersectionObserver', IO)

const base = {
  is_live: false, live_tv_url: null, radio_stream_url: null, youtube_url: null, facebook_url: null,
  schedule_sw: 'Jumapili saa 3 asubuhi', schedule_en: 'Sunday 9 AM',
}

beforeEach(() => {
  vi.mocked(siteSettingsService.get).mockReset()
})

test('shows the schedule, not "live now", when not live', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue(base)
  renderWithProviders(<Media />, { route: '/media/tv' })
  expect(await screen.findByText('Jumapili saa 3 asubuhi')).toBeInTheDocument()
  expect(screen.queryByText('LIVE SASA')).not.toBeInTheDocument()
})

test('shows the live badge and links to the live video when live', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({
    ...base, is_live: true, live_tv_url: 'https://youtube.com/live/abc',
  })
  renderWithProviders(<Media />, { route: '/media/tv' })
  expect(await screen.findByText('LIVE SASA')).toBeInTheDocument()
  const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
  expect(links).toContain('https://youtube.com/live/abc')
})

test('hides watch-on links that have no address', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({ ...base, youtube_url: 'https://youtube.com/@kanisa' })
  renderWithProviders(<Media />, { route: '/media/tv' })
  expect(await screen.findByText('Tazama kwenye YouTube')).toBeInTheDocument()
  expect(screen.queryByText('Tazama kwenye Facebook')).not.toBeInTheDocument()
})

test('radio address opens the radio tab and plays the saved link', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({ ...base, radio_stream_url: 'https://radio.example/stream' })
  const { container } = renderWithProviders(<Media />, { route: '/media/radio' })
  await vi.waitFor(() => expect(container.querySelector('audio')).not.toBeNull())
  expect(container.querySelector('audio')!.getAttribute('src')).toBe('https://radio.example/stream')
  expect(screen.queryByText(/Mch\. Samuel/)).not.toBeInTheDocument()
})

test('radio without a link says it is not available', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue(base)
  const { container } = renderWithProviders(<Media />, { route: '/media/radio' })
  expect(await screen.findByText('Redio haipatikani kwa sasa.')).toBeInTheDocument()
  expect(container.querySelector('audio')).toBeNull()
})

test('radio badge is in Swahili on the Swahili site', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({ ...base, radio_stream_url: 'https://radio.example/stream' })
  renderWithProviders(<Media />, { route: '/media/radio' })
  expect(await screen.findByText('LIVE SASA')).toBeInTheDocument()
  expect(screen.queryByText('LIVE RADIO')).not.toBeInTheDocument()
})
