import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { contactService } from '../../../services/content.service'
import InboxAdmin from './InboxAdmin'

vi.mock('../../../services/content.service', () => ({
  contactService: {
    listMessages: vi.fn(), listPrayers: vi.fn(),
    updateMessage: vi.fn(), removeMessage: vi.fn(), updatePrayer: vi.fn(), removePrayer: vi.fn(),
  },
}))

const long = 'Naomba taarifa kuhusu ratiba ya ndoa kwa mwezi ujao. '.repeat(5).trim()

beforeEach(() => {
  vi.mocked(contactService.listMessages).mockReset().mockResolvedValue([
    { id: 4, name: 'Asha', email: 'asha@example.org', phone: null, subject: 'Ndoa', message: long, is_read: false, created_at: '2026-11-29T10:00:00' },
    { id: 5, name: 'Juma', email: 'juma@example.org', phone: '+255 700 000 000', subject: 'Asante', message: 'Asante sana', is_read: true, created_at: '2026-11-20T10:00:00' },
  ])
  vi.mocked(contactService.listPrayers).mockReset().mockResolvedValue([
    { id: 2, name: 'Rehema', request: 'Niombeeni kwa ajili ya mtihani.', is_private: true, status: 'pending', created_at: '2026-11-29T09:00:00' },
  ])
  for (const f of ['updateMessage', 'removeMessage', 'updatePrayer', 'removePrayer'] as const) {
    vi.mocked(contactService[f]).mockReset().mockResolvedValue({})
  }
})

test('opening shows the whole message and marks it read', async () => {
  const user = userEvent.setup()
  renderWithProviders(<InboxAdmin kind="messages" />)
  await user.click(await screen.findByRole('button', { name: /Ndoa/ }))
  expect(screen.getByText(long)).toBeInTheDocument()
  expect(contactService.updateMessage).toHaveBeenCalledWith(4, { is_read: true })
})

test('the Unread tab shows only unread messages', async () => {
  const user = userEvent.setup()
  renderWithProviders(<InboxAdmin kind="messages" />)
  await screen.findByText('Asante')
  await user.click(screen.getByRole('tab', { name: /Havijasomwa \(1\)/ }))
  expect(screen.queryByText('Asante')).not.toBeInTheDocument()
  expect(screen.getByText('Ndoa')).toBeInTheDocument()
})

test('mark as unread', async () => {
  const user = userEvent.setup()
  renderWithProviders(<InboxAdmin kind="messages" />)
  await user.click(await screen.findByRole('button', { name: /Asante/ }))
  await user.click(screen.getByRole('button', { name: 'Weka kama haijasomwa' }))
  expect(contactService.updateMessage).toHaveBeenCalledWith(5, { is_read: false })
})

test('prayer marked as prayed, and private requests say so', async () => {
  const user = userEvent.setup()
  renderWithProviders(<InboxAdmin kind="prayers" />)
  const row = (await screen.findByText('Niombeeni kwa ajili ya mtihani.')).closest('.a-inbox-item') as HTMLElement
  expect(within(row).getByText('Siri')).toBeInTheDocument()
  await user.click(within(row).getByRole('button', { name: 'Weka kama tumeliombea' }))
  expect(contactService.updatePrayer).toHaveBeenCalledWith(2, { status: 'prayed' })
})

test('remove with undo', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  renderWithProviders(<InboxAdmin kind="messages" />)
  await user.click(await screen.findByRole('button', { name: /Asante/ }))
  await user.click(screen.getByRole('button', { name: 'Ondoa' }))
  expect(screen.queryByText('Asante sana')).not.toBeInTheDocument()
  expect(contactService.removeMessage).not.toHaveBeenCalled()
  await act(async () => { vi.advanceTimersByTime(10_000) })
  expect(contactService.removeMessage).toHaveBeenCalledWith(5)
  vi.useRealTimers()
})
