import { screen } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import * as content from '../../services/content.service'
import Footer from './Footer'
import WhatsAppFAB from './WhatsAppFAB'
import Mawasiliano from '../../pages/public/Mawasiliano'
import Home from '../../pages/public/Home'

const { page } = vi.hoisted(() => ({
  page: (total: number) => ({ items: [], total, page: 1, per_page: 1, pages: total ? 1 : 0 }),
}))

vi.mock('../../services/content.service', () => ({
  siteSettingsService: { get: vi.fn() },
  newsService: { list: vi.fn().mockResolvedValue(page(0)) },
  eventsService: { list: vi.fn().mockResolvedValue(page(0)) },
  programsService: { list: vi.fn().mockResolvedValue(page(0)) },
  branchesService: { list: vi.fn().mockResolvedValue(page(0)) },
  heroService: { get: vi.fn().mockResolvedValue({}) },
  verseService: { list: vi.fn().mockResolvedValue(page(0)) },
  contactService: { sendMessage: vi.fn(), sendPrayer: vi.fn() },
  translateText: vi.fn(),
}))

class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}
vi.stubGlobal('IntersectionObserver', IO)

const EMPTY = {
  address_sw: null, address_en: null, phone_primary: null, phone_secondary: null,
  email_primary: null, email_secondary: null, whatsapp_number: null,
  office_hours_sw: null, office_hours_en: null, facebook_url: null, youtube_url: null,
  instagram_url: null, map_embed_url: null, live_tv_url: null, is_live: false,
  radio_stream_url: null, schedule_sw: null, schedule_en: null, members_count: null,
}
const settings = (over: Record<string, unknown> = {}) => ({ ...EMPTY, ...over })

beforeEach(() => {
  vi.mocked(content.siteSettingsService.get).mockReset()
})

test('footer hides social icons with no link', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings({ facebook_url: 'https://facebook.com/kanisa' }))
  renderWithProviders(<Footer />)
  const fb = await screen.findByRole('link', { name: 'Facebook' })
  expect(fb).toHaveAttribute('href', 'https://facebook.com/kanisa')
  expect(screen.queryByRole('link', { name: 'YouTube' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Instagram' })).not.toBeInTheDocument()
})

test('footer shows phones and office hours from settings', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings({
    phone_primary: '+255 700 111 222',
    office_hours_sw: 'Jumatatu – Ijumaa: 8:00 – 17:00',
    office_hours_en: 'Monday – Friday: 8:00 – 17:00',
  }))
  renderWithProviders(<Footer />)
  expect(await screen.findByText(/\+255 700 111 222/)).toBeInTheDocument()
  expect(screen.getByText('Jumatatu – Ijumaa')).toBeInTheDocument()
  expect(screen.getByText('8:00 – 17:00')).toBeInTheDocument()
  expect(screen.queryByText(/254 000 001/)).not.toBeInTheDocument()
})

test('whatsapp button hidden without number', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings())
  const { container } = renderWithProviders(<WhatsAppFAB />)
  await vi.waitFor(() => expect(content.siteSettingsService.get).toHaveBeenCalled())
  await new Promise((r) => setTimeout(r, 20))
  expect(container.querySelector('a[href*="wa.me"]')).toBeNull()
  expect(container).toBeEmptyDOMElement()
})

test('whatsapp link uses the saved number', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings({ whatsapp_number: '255700111222' }))
  const { container } = renderWithProviders(<WhatsAppFAB />)
  await vi.waitFor(() => expect(container).not.toBeEmptyDOMElement())
  screen.getByRole('button').click()
  const link = await vi.waitFor(() => {
    const a = container.querySelector('a[href*="wa.me"]')
    if (!a) throw new Error('no link yet')
    return a
  })
  expect(link.getAttribute('href')).toContain('https://wa.me/255700111222')
})

test('contact page shows phone from settings and no map without a link', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings({ phone_primary: '+255 700 111 222' }))
  const { container } = renderWithProviders(<Mawasiliano />)
  expect(await screen.findByText(/\+255 700 111 222/)).toBeInTheDocument()
  expect(screen.queryByText(/754 000 001/)).not.toBeInTheDocument()
  expect(container.querySelector('iframe')).toBeNull()
})

test('home stats use real counts and the saved members figure', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings({ members_count: '12,500+' }))
  vi.mocked(content.branchesService.list).mockResolvedValue(page(7))
  vi.mocked(content.programsService.list).mockResolvedValue(page(0))
  renderWithProviders(<Home />, { lang: 'en' })
  expect(await screen.findByTestId('stat-branches')).toHaveAttribute('data-value', '7')
  expect(screen.getByTestId('stat-members')).toHaveAttribute('data-value', '12500')
  expect(screen.getByTestId('stat-years')).toHaveAttribute('data-value', String(new Date().getFullYear() - 1891))
  // no programs yet: the card is hidden rather than showing 0
  expect(screen.queryByTestId('stat-programs')).not.toBeInTheDocument()
  // "this week's events" are the next ones, not the oldest in the database
  expect(content.eventsService.list).toHaveBeenCalledWith(expect.objectContaining({ upcoming: true }))
})

test('no address heading when there are no contact details', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings())
  renderWithProviders(<Footer />)
  await vi.waitFor(() => expect(content.siteSettingsService.get).toHaveBeenCalled())
  await new Promise((r) => setTimeout(r, 20))
  expect(screen.queryByText('Anwani')).not.toBeInTheDocument()
})

test('contact page has no contact heading over an empty list', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings())
  renderWithProviders(<Mawasiliano />)
  await vi.waitFor(() => expect(content.siteSettingsService.get).toHaveBeenCalled())
  await new Promise((r) => setTimeout(r, 20))
  expect(screen.queryByText('Pata Habari Zetu')).not.toBeInTheDocument()
})

test('contact page shows no map placeholder, and the real map when a link is saved', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings())
  const first = renderWithProviders(<Mawasiliano />)
  await vi.waitFor(() => expect(content.siteSettingsService.get).toHaveBeenCalled())
  expect(screen.queryByText(/itaunganishwa/)).not.toBeInTheDocument()
  first.unmount()
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings({ map_embed_url: 'https://www.google.com/maps/embed?pb=x' }))
  const { container } = renderWithProviders(<Mawasiliano />)
  await vi.waitFor(() => expect(container.querySelectorAll('iframe')).toHaveLength(1))
  expect(container.querySelector('iframe')!.getAttribute('src')).toBe('https://www.google.com/maps/embed?pb=x')
})

test('home hero photo keeps its saved focus point in view', async () => {
  vi.mocked(content.siteSettingsService.get).mockResolvedValue(settings())
  vi.mocked(content.heroService.get).mockResolvedValue({
    bg_type: 'single', bg_images: [{ url: '/media/files/kanisa.jpg', focus_x: 20, focus_y: 70 }],
  })
  const { container } = renderWithProviders(<Home />)
  await vi.waitFor(() => expect(container.querySelector('img[src="/media/files/kanisa.jpg"]')).not.toBeNull())
  const img = container.querySelector('img[src="/media/files/kanisa.jpg"]') as HTMLImageElement
  expect(img.style.objectPosition).toBe('20% 70%')
})
