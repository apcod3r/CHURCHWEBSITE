import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { contactService, departmentsService } from '../../../services/content.service'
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

