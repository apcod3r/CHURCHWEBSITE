import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { contactService, departmentsService } from '../../../services/content.service'
import DepartmentsAdmin from './DepartmentsAdmin'
import InboxAdmin from './InboxAdmin'

vi.mock('../../../services/content.service', () => ({
  departmentsService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  contactService: {
    listMessages: vi.fn(), listPrayers: vi.fn(),
    updateMessage: vi.fn(), removeMessage: vi.fn(), updatePrayer: vi.fn(), removePrayer: vi.fn(),
  },
  translateText: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(departmentsService.list).mockReset().mockResolvedValue([])
  vi.mocked(departmentsService.create).mockReset().mockResolvedValue({})
  vi.mocked(contactService.listMessages).mockReset().mockResolvedValue([])
  vi.mocked(contactService.listPrayers).mockReset().mockResolvedValue([])
  vi.mocked(contactService.updateMessage).mockReset().mockResolvedValue({})
})

test('DepartmentsAdmin lists hidden departments too', async () => {
  vi.mocked(departmentsService.list).mockResolvedValue([
    { id: 1, name_sw: 'Idara ya Vijana', name_en: 'Youth', is_active: false, leader: 'L', icon: 'Users', color: '#7c3aed' },
  ])
  renderWithProviders(<DepartmentsAdmin />)
  expect(await screen.findByText('Idara ya Vijana')).toBeInTheDocument()
  expect(screen.getByText('Imefichwa')).toBeInTheDocument()
  expect(departmentsService.list).toHaveBeenCalledWith({ include_drafts: true })
})

test('DepartmentsAdmin saves a new department', async () => {
  const user = userEvent.setup()
  renderWithProviders(<DepartmentsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Idara/ }))
  const names = screen.getAllByPlaceholderText('Jina la idara...')
  await user.type(names[0], 'Idara ya Wanawake')
  await user.type(names[1], "Women's Department")
  const texts = screen.getAllByPlaceholderText('Kazi za idara hii...')
  await user.type(texts[0], 'Huduma kwa wanawake')
  await user.type(texts[1], 'Ministry to women')
  await user.type(screen.getByPlaceholderText('Jina la kiongozi'), 'Bi. Rehema')
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(vi.mocked(departmentsService.create).mock.calls[0][0]).toMatchObject({
    name_sw: 'Idara ya Wanawake', name_en: "Women's Department",
    description_sw: 'Huduma kwa wanawake', description_en: 'Ministry to women',
    leader: 'Bi. Rehema', is_active: true,
  })
})

test('DepartmentsAdmin does not save without a name and leader', async () => {
  const user = userEvent.setup()
  renderWithProviders(<DepartmentsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Idara/ }))
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(departmentsService.create).not.toHaveBeenCalled()
})

test('Inbox shows the full message and marks it read when opened', async () => {
  const long = 'Naomba taarifa kuhusu ratiba ya ndoa. '.repeat(10).trim()
  vi.mocked(contactService.listMessages).mockResolvedValue([
    { id: 4, name: 'Asha', email: 'asha@example.org', phone: null, subject: 'Ndoa', message: long,
      is_read: false, created_at: '2026-11-29T10:00:00' },
  ])
  const user = userEvent.setup()
  renderWithProviders(<InboxAdmin />)
  await user.click(await screen.findByText('Ndoa'))
  expect(screen.getByText(long)).toBeInTheDocument()
  expect(contactService.updateMessage).toHaveBeenCalledWith(4, { is_read: true })
})

test('Inbox lists prayer requests on their own tab', async () => {
  vi.mocked(contactService.listPrayers).mockResolvedValue([
    { id: 2, name: 'Juma', request: 'Niombeeni kwa ajili ya mtihani.', is_private: true, status: 'pending',
      created_at: '2026-11-29T10:00:00' },
  ])
  const user = userEvent.setup()
  renderWithProviders(<InboxAdmin />)
  await user.click(await screen.findByRole('button', { name: /Maombi/ }))
  expect(await screen.findByText('Niombeeni kwa ajili ya mtihani.')).toBeInTheDocument()
})

test('Inbox does not say "no messages" while loading', async () => {
  vi.mocked(contactService.listMessages).mockReturnValue(new Promise(() => {}))
  renderWithProviders(<InboxAdmin />)
  await new Promise((r) => setTimeout(r, 20))
  expect(screen.queryByText('Hakuna ujumbe bado.')).not.toBeInTheDocument()
})

test('Inbox says so when messages cannot be loaded', async () => {
  vi.mocked(contactService.listMessages).mockRejectedValue(new Error('network'))
  renderWithProviders(<InboxAdmin />)
  expect(await screen.findByText('Imeshindwa kupakia ujumbe. Jaribu tena.')).toBeInTheDocument()
  expect(screen.queryByText('Hakuna ujumbe bado.')).not.toBeInTheDocument()
})

test('DepartmentsAdmin can clear a saved picture', async () => {
  vi.mocked(departmentsService.list).mockResolvedValue([
    { id: 3, name_sw: 'Idara', name_en: 'Dept', description_sw: 'd', description_en: 'd', leader: 'L',
      image: '/media/files/old.jpg', contact_email: 'old@example.org', is_active: true, icon: 'Users', color: '#7c3aed' },
  ])
  vi.mocked(departmentsService.update).mockReset().mockResolvedValue({})
  const user = userEvent.setup()
  renderWithProviders(<DepartmentsAdmin />)
  await screen.findByText('Idara')
  await user.click(screen.getByRole('button', { name: 'Hariri' }))
  await user.clear(screen.getByDisplayValue('old@example.org'))
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  // an empty string is sent (null would be ignored by the server and keep the old value)
  expect(vi.mocked(departmentsService.update).mock.calls[0][1]).toMatchObject({ contact_email: '' })
})
