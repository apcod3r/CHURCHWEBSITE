import { screen } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { adminService } from '../../services/admin.service'
import { contactService } from '../../services/content.service'
import Dashboard from './Dashboard'

vi.mock('../../services/admin.service', () => ({ adminService: { list: vi.fn() } }))
vi.mock('../../services/content.service', () => ({ contactService: { listMessages: vi.fn(), listPrayers: vi.fn() } }))
vi.mock('../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 1, name: 'Neema', role: 'editor' } }) }))

beforeEach(() => {
  vi.mocked(adminService.list).mockImplementation(async (r: string) => {
    if (r === 'news') return [
      { id: 3, title_sw: 'Rasimu ya Habari', published: false, updated_at: '2026-11-29T10:00:00' },
      { id: 4, title_sw: 'Habari Iliyochapishwa', published: true, updated_at: '2026-11-29T11:00:00' },
    ]
    if (r === 'events') return [{ id: 8, title_sw: 'Rasimu ya Tukio', published: false, updated_at: '2026-11-28T10:00:00' }]
    return []
  })
  vi.mocked(contactService.listMessages).mockResolvedValue([{ id: 1, is_read: false }, { id: 2, is_read: false }])
  vi.mocked(contactService.listPrayers).mockResolvedValue([{ id: 1, status: 'pending' }])
})

test('shows drafts waiting, newest first, with Open links', async () => {
  renderWithProviders(<Dashboard />)
  const first = await screen.findByText('Rasimu ya Habari')
  const second = screen.getByText('Rasimu ya Tukio')
  expect(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(screen.queryByText('Habari Iliyochapishwa')).not.toBeInTheDocument()
  const opens = screen.getAllByRole('link', { name: 'Fungua' }).map((a) => a.getAttribute('href'))
  expect(opens).toEqual(['/admin/news/3', '/admin/events'])
})

test('tiles link to the right pages', async () => {
  renderWithProviders(<Dashboard />)
  expect(screen.getByRole('link', { name: /Andika habari/ })).toHaveAttribute('href', '/admin/news/new')
  expect(screen.getByRole('link', { name: /Ongeza tukio/ })).toHaveAttribute('href', '/admin/events')
  expect(screen.getByRole('link', { name: /Badilisha ukurasa wa mbele/ })).toHaveAttribute('href', '/admin/front-page')
  expect(screen.getByRole('link', { name: /Tuko hewani/ })).toHaveAttribute('href', '/admin/live')
})

test('shows new messages and prayer requests', async () => {
  renderWithProviders(<Dashboard />)
  expect(await screen.findByText('Ujumbe mpya 2')).toBeInTheDocument()
  expect(screen.getByText('Maombi yanayosubiri 1')).toBeInTheDocument()
})
