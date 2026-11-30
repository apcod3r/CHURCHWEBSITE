import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { siteSettingsService } from '../../../services/content.service'
import SettingsAdmin from './SettingsAdmin'

vi.mock('../../../services/content.service', () => ({
  siteSettingsService: { get: vi.fn(), update: vi.fn() },
  translateText: vi.fn(),
}))

const SAVED = {
  address_sw: 'S.L.P 16, Mbeya', address_en: 'P.O. Box 16, Mbeya',
  phone_primary: '+255 25 250 0001', phone_secondary: null,
  email_primary: 'info@example.org', email_secondary: null,
  whatsapp_number: '255754000001',
  office_hours_sw: null, office_hours_en: null,
  facebook_url: null, youtube_url: null, instagram_url: null, map_embed_url: null,
  live_tv_url: null, is_live: false, radio_stream_url: null,
  schedule_sw: null, schedule_en: null, history_intro_sw: null, history_intro_en: null,
  members_count: '12,500+', theme: 'dark',
}

beforeEach(() => {
  vi.mocked(siteSettingsService.get).mockReset().mockResolvedValue(SAVED)
  vi.mocked(siteSettingsService.update).mockReset().mockResolvedValue(SAVED)
})

test('loads saved values', async () => {
  renderWithProviders(<SettingsAdmin />)
  expect(await screen.findByDisplayValue('+255 25 250 0001')).toBeInTheDocument()
  expect(screen.getByDisplayValue('12,500+')).toBeInTheDocument()
  expect(screen.getByText('Mipangilio ya Tovuti')).toBeInTheDocument()
})

test('saves an edited phone number', async () => {
  const user = userEvent.setup()
  renderWithProviders(<SettingsAdmin />)
  const phone = await screen.findByDisplayValue('+255 25 250 0001')
  await user.clear(phone)
  await user.type(phone, '+255 700 111 222')
  await user.click(screen.getByRole('button', { name: 'Hifadhi mabadiliko' }))
  expect(siteSettingsService.update).toHaveBeenCalledTimes(1)
  expect(vi.mocked(siteSettingsService.update).mock.calls[0][0]).toMatchObject({
    phone_primary: '+255 700 111 222',
    members_count: '12,500+',
  })
})

test('shows the field error from the server next to that field', async () => {
  vi.mocked(siteSettingsService.update).mockRejectedValue({
    response: { status: 422, data: { detail: { code: 'invalid_field', field: 'facebook_url' } } },
  })
  const user = userEvent.setup()
  renderWithProviders(<SettingsAdmin />)
  await screen.findByDisplayValue('+255 25 250 0001')
  await user.type(screen.getByPlaceholderText('https://facebook.com/ukurasa-wenu'), 'facebook')
  await user.click(screen.getByRole('button', { name: 'Hifadhi mabadiliko' }))
  expect(await screen.findByText('Kiungo hiki si sahihi. Kianze na https://')).toBeInTheDocument()
})

test('switches the public site to the white look', async () => {
  const user = userEvent.setup()
  renderWithProviders(<SettingsAdmin />)
  await screen.findByDisplayValue('+255 25 250 0001')
  await user.click(screen.getByRole('radio', { name: /Nyeupe/ }))
  await user.click(screen.getByRole('button', { name: 'Hifadhi mabadiliko' }))
  expect(vi.mocked(siteSettingsService.update).mock.calls[0][0]).toMatchObject({ theme: 'light' })
})

test('live switch saves immediately and says so', async () => {
  const user = userEvent.setup()
  renderWithProviders(<SettingsAdmin />)
  await screen.findByDisplayValue('+255 25 250 0001')
  await user.click(screen.getByRole('switch', { name: /Tuko hewani sasa/ }))
  expect(siteSettingsService.update).toHaveBeenCalledWith({ is_live: true })
  expect(await screen.findByText('Alama ya Live sasa inaonekana kwenye tovuti.')).toBeInTheDocument()
})

test('/admin/live opens with the Live card highlighted', async () => {
  renderWithProviders(<SettingsAdmin section="live" />)
  await screen.findByDisplayValue('+255 25 250 0001')
  expect(document.getElementById('settings-live')?.className).toContain('a-card-focus')
})

test('a TV link shows a preview', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({ ...SAVED, live_tv_url: 'https://youtu.be/dQw4w9WgXcQ' })
  renderWithProviders(<SettingsAdmin />)
  await screen.findByDisplayValue('+255 25 250 0001')
  expect(document.querySelector('iframe')?.getAttribute('src')).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
})
