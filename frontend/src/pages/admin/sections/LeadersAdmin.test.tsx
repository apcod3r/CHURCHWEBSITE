import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { leadersService } from '../../../services/content.service'
import LeadersAdmin from './LeadersAdmin'

vi.mock('../../../services/content.service', () => ({
  leadersService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  translateText: vi.fn(),
}))

const leader = (over: Record<string, unknown>) => ({
  id: 1, name: 'X', role_sw: 'Askofu', role_en: 'Bishop', bio_sw: 'Wasifu', bio_en: 'Bio',
  email: '', phone: '', is_active: true, is_former: false, sort_order: 0, image: '', ...over,
})

beforeEach(() => {
  vi.mocked(leadersService.list).mockReset()
  vi.mocked(leadersService.update).mockReset().mockResolvedValue({})
})

test('lists hidden and former leaders', async () => {
  vi.mocked(leadersService.list).mockResolvedValue([
    leader({ id: 1, name: 'Aliyefichwa', is_active: false }),
    leader({ id: 2, name: 'Wa Zamani Juma', is_former: true }),
  ])
  renderWithProviders(<LeadersAdmin />)
  expect(await screen.findByText('Aliyefichwa')).toBeInTheDocument()
  expect(screen.getByText('Wa Zamani Juma')).toBeInTheDocument()
  expect(screen.getByText('Wa zamani')).toBeInTheDocument()
  expect(leadersService.list).toHaveBeenCalledWith({ include_drafts: true })
})

test('saves the former-leader switch', async () => {
  vi.mocked(leadersService.list).mockResolvedValue([leader({ id: 7, name: 'Mch. Daudi' })])
  const user = userEvent.setup()
  renderWithProviders(<LeadersAdmin />)
  await screen.findByText('Mch. Daudi')
  await user.click(screen.getByRole('button', { name: 'Hariri' }))
  const toggle = screen
    .getByText('Kiongozi wa zamani – onyesha kwenye ukurasa wa Historia')
    .closest('label')!
    .querySelector('button')!
  await user.click(toggle)
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(leadersService.update).toHaveBeenCalledWith(7, expect.objectContaining({ is_former: true }))
})
