import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { contactService } from '../../services/content.service'
import { authService } from '../../services/auth.service'
import AdminLayout from './AdminLayout'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useUndoableRemove } from '../../lib/undoContext'

let role = 'editor'
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 1, name: 'Neema K.', email: 'neema@example.org', role }, logout: vi.fn() }),
}))
vi.mock('../../services/content.service', () => ({
  contactService: { listMessages: vi.fn(), listPrayers: vi.fn() },
}))
vi.mock('../../services/auth.service', () => ({ authService: { changePassword: vi.fn() } }))

function renderLayout() {
  return renderWithProviders(
    <Routes><Route path="/admin" element={<AdminLayout />}><Route index element={<p>Ukurasa</p>} /></Route></Routes>,
    { route: '/admin' },
  )
}

beforeEach(() => {
  role = 'editor'
  window.innerWidth = 1366
  vi.mocked(contactService.listMessages).mockResolvedValue([
    { id: 1, is_read: false }, { id: 2, is_read: false }, { id: 3, is_read: false }, { id: 4, is_read: true },
  ])
  vi.mocked(contactService.listPrayers).mockResolvedValue([])
})
afterEach(() => { window.innerWidth = 1366 })

test('editor does not see Users', async () => {
  renderLayout()
  await screen.findByText('Ukurasa')
  expect(screen.queryByRole('link', { name: /Watumiaji/ })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Habari/ })).toBeInTheDocument()
})

test('admin sees Users', async () => {
  role = 'admin'
  renderLayout()
  expect(await screen.findByRole('link', { name: /Watumiaji/ })).toBeInTheDocument()
})

test('unread counts shown next to Messages', async () => {
  renderLayout()
  const link = await screen.findByRole('link', { name: /Ujumbe/ })
  await vi.waitFor(() => expect(within(link).getByText('3')).toBeInTheDocument())
})

test('menu button opens the sidebar on narrow screens', async () => {
  window.innerWidth = 390
  const user = userEvent.setup()
  renderLayout()
  act(() => { window.dispatchEvent(new Event('resize')) })
  await screen.findByText('Ukurasa')
  expect(screen.queryByRole('link', { name: /Habari/ })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Fungua menyu' }))
  expect(screen.getByRole('link', { name: /Habari/ })).toBeInTheDocument()
})

test('change password shows wrong-password sentence', async () => {
  vi.mocked(authService.changePassword).mockRejectedValue({ response: { status: 400, data: { detail: { code: 'wrong_password' } } } })
  const user = userEvent.setup()
  renderLayout()
  await user.click(await screen.findByRole('button', { name: /Neema K\./ }))
  await user.click(screen.getByRole('button', { name: 'Badilisha nenosiri langu' }))
  await user.type(screen.getByLabelText('Nenosiri la sasa'), 'si-sahihi')
  await user.type(screen.getByLabelText('Nenosiri jipya'), 'mpya-kabisa-2026')
  await user.type(screen.getByLabelText('Rudia nenosiri jipya'), 'mpya-kabisa-2026')
  await user.click(screen.getByRole('button', { name: 'Badilisha nenosiri' }))
  expect(await screen.findByText('Nenosiri la sasa si sahihi.')).toBeInTheDocument()
})

test('shows the greeting, role and language switch', async () => {
  renderLayout()
  expect(await screen.findByText('Karibu, Neema K.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument()
})


function NeedsUndo() {
  useUndoableRemove()
  return <p>Inaweza kuondoa</p>
}

test('pages inside the admin can use Undo (the frame provides it)', async () => {
  // Rendered without the test helper, which would supply Undo itself.
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes><Route path="/admin" element={<AdminLayout />}><Route index element={<NeedsUndo />} /></Route></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  expect(await screen.findByText('Inaweza kuondoa')).toBeInTheDocument()
})
