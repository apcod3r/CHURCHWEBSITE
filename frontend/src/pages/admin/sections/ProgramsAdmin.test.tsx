import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { adminService } from '../../../services/admin.service'
import ProgramsAdmin from './ProgramsAdmin'

vi.mock('../../../services/admin.service', () => ({
  adminService: { list: vi.fn(), get: vi.fn(), save: vi.fn(), remove: vi.fn() },
}))
vi.mock('../../../services/content.service', () => ({ mediaService: { upload: vi.fn() } }))

beforeEach(() => {
  vi.mocked(adminService.list).mockReset().mockResolvedValue([
    { id: 1, title_sw: 'Kwaya ya Vijana', title_en: 'Youth Choir', category: 'vijana', leader: 'Juma', published: false },
  ])
  vi.mocked(adminService.save).mockReset().mockResolvedValue({ id: 2 })
})

test('lists programmes with their kind in words', async () => {
  renderWithProviders(<ProgramsAdmin />)
  const row = (await screen.findByText('Kwaya ya Vijana')).closest('.a-row') as HTMLElement
  expect(row.textContent).toContain('Vijana (JUWATA)')
  expect(row.textContent).toContain('Bado haijachapishwa')
})

test('publish needs both languages; a draft saves', async () => {
  const user = userEvent.setup()
  renderWithProviders(<ProgramsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Programu/ }))
  await user.type(screen.getByLabelText('Jina la programu (Kiswahili)'), 'Huduma ya Wagonjwa')
  expect(screen.getByRole('button', { name: 'Chapisha sasa' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('programs', null, expect.objectContaining({ title_sw: 'Huduma ya Wagonjwa', published: false }))
})
