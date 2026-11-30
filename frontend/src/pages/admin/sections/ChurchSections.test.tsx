import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { adminService } from '../../../services/admin.service'
import { mediaService } from '../../../services/content.service'
import LeadersAdmin from './LeadersAdmin'
import BranchesAdmin from './BranchesAdmin'
import DepartmentsAdmin from './DepartmentsAdmin'
import HistoryAdmin from './HistoryAdmin'
import DocumentsAdmin from './DocumentsAdmin'

vi.mock('../../../services/admin.service', () => ({
  adminService: { list: vi.fn(), get: vi.fn(), save: vi.fn(), remove: vi.fn() },
}))
vi.mock('../../../services/content.service', () => ({ mediaService: { upload: vi.fn() } }))

beforeEach(() => {
  vi.mocked(adminService.list).mockReset().mockResolvedValue([])
  vi.mocked(adminService.save).mockReset().mockResolvedValue({ id: 9 })
  vi.mocked(mediaService.upload).mockReset()
})

async function openAdd(name: RegExp) {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name }))
  return user
}

test('Leaders: former leaders are marked, hidden ones show as not on the website', async () => {
  vi.mocked(adminService.list).mockResolvedValue([
    { id: 1, name: 'Askofu wa Zamani', role_sw: 'Askofu', role_en: 'Bishop', is_active: true, is_former: true, sort_order: 2 },
    { id: 2, name: 'Mchungaji Juma', role_sw: 'Mchungaji', role_en: 'Pastor', is_active: false, is_former: false, sort_order: 1 },
  ])
  renderWithProviders(<LeadersAdmin />)
  const former = (await screen.findByText('Askofu wa Zamani')).closest('.a-row') as HTMLElement
  expect(former.textContent).toContain('Kiongozi wa zamani')
  const rows = [...document.querySelectorAll('.a-row-title')].map((e) => e.textContent)
  expect(rows).toEqual(['Mchungaji Juma', 'Askofu wa Zamani']) // by order number
})

test('Leaders: showing on the website needs both languages; a name is needed', async () => {
  renderWithProviders(<LeadersAdmin />)
  const user = await openAdd(/Ongeza Kiongozi/)
  await user.type(screen.getByLabelText('Cheo (Kiswahili)'), 'Mchungaji')
  expect(screen.getByRole('button', { name: 'Chapisha sasa' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).not.toHaveBeenCalled()
  expect(screen.getByText('Jaza kwanza: Jina kamili.')).toBeInTheDocument()
  await user.type(screen.getByLabelText('Jina kamili'), 'Mch. Daudi')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('leaders', null, expect.objectContaining({ name: 'Mch. Daudi', is_active: false, is_former: false }))
})

test('Branches: showing on the website needs both languages', async () => {
  renderWithProviders(<BranchesAdmin />)
  const user = await openAdd(/Ongeza Tawi/)
  await user.type(screen.getByLabelText('Mahali (Kiswahili)'), 'Tukuyu')
  expect(screen.getByRole('button', { name: 'Chapisha sasa' })).toBeDisabled()
  expect(screen.getByLabelText(/^Kiungo cha Google Maps cha kanisa hili/)).toBeInTheDocument()
})

test('Departments: a draft saves with its leader', async () => {
  renderWithProviders(<DepartmentsAdmin />)
  const user = await openAdd(/Ongeza Idara/)
  await user.type(screen.getByLabelText('Jina (Kiswahili)'), 'Idara ya Wanawake')
  await user.type(screen.getByLabelText('Kiongozi wa idara'), 'Bi. Rehema')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('departments', null, expect.objectContaining({
    name_sw: 'Idara ya Wanawake', leader: 'Bi. Rehema', is_active: false,
  }))
})

test('History: entries sorted by year; a year is needed', async () => {
  vi.mocked(adminService.list).mockResolvedValue([
    { id: 1, year: 2000, title_sw: 'Mwaka Elfu Mbili', kind: 'growth', published: true },
    { id: 2, year: 1891, title_sw: 'Wamishonari Wafika', kind: 'founding', published: false },
  ])
  renderWithProviders(<HistoryAdmin />)
  await screen.findByText('Wamishonari Wafika')
  const rows = [...document.querySelectorAll('.a-row-title')].map((e) => e.textContent)
  expect(rows).toEqual(['Wamishonari Wafika', 'Mwaka Elfu Mbili'])
  const user = await openAdd(/Ongeza Tukio la Kihistoria/)
  await user.type(screen.getByLabelText('Kichwa (Kiswahili)'), 'Shule Yafunguliwa')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).not.toHaveBeenCalled()
  await user.type(screen.getByLabelText('Mwaka'), '1950')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('history', null, expect.objectContaining({ year: 1950, kind: 'growth' }))
})

test('Documents: a PDF must be uploaded before saving', async () => {
  vi.mocked(mediaService.upload).mockResolvedValue({ filename: 'k.pdf', url: '/media/files/k.pdf', size: 2_000_000 })
  renderWithProviders(<DocumentsAdmin />)
  const user = await openAdd(/Ongeza Nyaraka/)
  await user.type(screen.getByLabelText('Jina (Kiswahili)'), 'Katiba ya Kanisa')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).not.toHaveBeenCalled()
  await user.upload(screen.getByLabelText('Faili la PDF'), new File(['%PDF-1.4'], 'katiba.pdf', { type: 'application/pdf' }))
  expect(await screen.findByText(/katiba\.pdf/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('documents', null, expect.objectContaining({
    title_sw: 'Katiba ya Kanisa', file_url: '/media/files/k.pdf', file_size: 2_000_000,
  }))
})
