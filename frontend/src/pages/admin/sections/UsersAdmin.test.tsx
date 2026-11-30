import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { usersService } from '../../../services/content.service'
import UsersAdmin from './UsersAdmin'

let me = { id: 1, email: 'mimi@example.org', name: 'Mimi', role: 'admin' }
vi.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ user: me }) }))
vi.mock('../../../services/content.service', () => ({
  usersService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), setPassword: vi.fn() },
}))

beforeEach(() => {
  me = { id: 1, email: 'mimi@example.org', name: 'Mimi', role: 'admin' }
  vi.mocked(usersService.list).mockReset().mockResolvedValue({ items: [
    { id: 1, email: 'mimi@example.org', name: 'Mimi', role: 'admin', is_active: true, last_login: null },
    { id: 7, email: 'neema@example.org', name: 'Neema K.', role: 'editor', is_active: true, last_login: '2026-11-29T08:00:00' },
  ], total: 2, page: 1, per_page: 20, pages: 1 })
  vi.mocked(usersService.setPassword).mockReset().mockResolvedValue({})
  vi.mocked(usersService.create).mockReset().mockResolvedValue({})
  vi.mocked(usersService.remove).mockReset().mockResolvedValue(undefined)
})

test('shows role labels in words', async () => {
  renderWithProviders(<UsersAdmin />)
  const row = (await screen.findByText('Neema K.')).closest('.a-row') as HTMLElement
  expect(row.textContent).toContain('Mhariri wa Media')
  expect(row.textContent).toContain('neema@example.org')
})

test('admin is not offered the Head admin choice', async () => {
  const user = userEvent.setup()
  renderWithProviders(<UsersAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Mtumiaji/ }))
  expect(screen.getByLabelText('Mhariri wa Media')).toBeInTheDocument()
  expect(screen.queryByLabelText('Msimamizi Mkuu')).not.toBeInTheDocument()
})

test('a super admin may add a Head admin', async () => {
  me = { ...me, role: 'super_admin' }
  const user = userEvent.setup()
  renderWithProviders(<UsersAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Mtumiaji/ }))
  await user.type(screen.getByLabelText('Jina kamili'), 'Daudi M.')
  await user.type(screen.getByLabelText('Barua pepe'), 'daudi@example.org')
  await user.type(screen.getByLabelText('Nenosiri la kwanza'), 'nenosiri-zuri-1')
  await user.click(screen.getByLabelText('Msimamizi Mkuu'))
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(usersService.create).toHaveBeenCalledWith({ name: 'Daudi M.', email: 'daudi@example.org', password: 'nenosiri-zuri-1', role: 'admin' })
})

test('reset password posts new password', async () => {
  const user = userEvent.setup()
  renderWithProviders(<UsersAdmin />)
  const row = (await screen.findByText('Neema K.')).closest('.a-row') as HTMLElement
  await user.click(within(row).getByRole('button', { name: 'Weka nenosiri jipya' }))
  await user.type(screen.getByLabelText('Nenosiri jipya'), 'imewekwa-na-admin')
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(usersService.setPassword).toHaveBeenCalledWith(7, 'imewekwa-na-admin')
})

test('cannot remove yourself', async () => {
  renderWithProviders(<UsersAdmin />)
  const mine = (await screen.findByText('Mimi')).closest('.a-row') as HTMLElement
  expect(within(mine).queryByRole('button', { name: 'Ondoa' })).not.toBeInTheDocument()
})

test('removing names the person and is immediate', async () => {
  const user = userEvent.setup()
  renderWithProviders(<UsersAdmin />)
  const row = (await screen.findByText('Neema K.')).closest('.a-row') as HTMLElement
  await user.click(within(row).getByRole('button', { name: 'Ondoa' }))
  expect(screen.getByRole('dialog', { name: 'Ondoa akaunti ya Neema K.?' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Ndiyo, ondoa akaunti' }))
  expect(usersService.remove).toHaveBeenCalledWith(7)
})
