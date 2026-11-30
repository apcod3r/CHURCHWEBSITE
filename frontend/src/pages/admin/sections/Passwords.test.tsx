import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { authService } from '../../../services/auth.service'
import { usersService } from '../../../services/content.service'
import AccountAdmin from './AccountAdmin'
import UsersAdmin from './UsersAdmin'

vi.mock('../../../services/auth.service', () => ({
  authService: { changePassword: vi.fn(), me: vi.fn(), login: vi.fn(), logout: vi.fn() },
}))
vi.mock('../../../services/content.service', () => ({
  usersService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), setPassword: vi.fn() },
  translateText: vi.fn(),
}))
vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 1, email: 'me@example.org', name: 'Mimi', role: 'super_admin' } }),
}))

beforeEach(() => {
  vi.mocked(authService.changePassword).mockReset().mockResolvedValue(undefined)
  vi.mocked(usersService.setPassword).mockReset().mockResolvedValue({})
  vi.mocked(usersService.list).mockReset().mockResolvedValue({
    items: [{ id: 7, email: 'mhariri@example.org', name: 'Mhariri', role: 'editor', is_active: true }],
    total: 1, page: 1, per_page: 20, pages: 1,
  })
})

async function fillAccount(current: string, next: string, again: string) {
  const user = userEvent.setup()
  renderWithProviders(<AccountAdmin />)
  await user.type(screen.getByLabelText('Nenosiri la sasa'), current)
  await user.type(screen.getByLabelText('Nenosiri jipya'), next)
  await user.type(screen.getByLabelText('Rudia nenosiri jipya'), again)
  await user.click(screen.getByRole('button', { name: 'Badilisha nenosiri' }))
}

test('changes my password', async () => {
  await fillAccount('ya-zamani-123', 'mpya-kabisa-2026', 'mpya-kabisa-2026')
  expect(authService.changePassword).toHaveBeenCalledWith('ya-zamani-123', 'mpya-kabisa-2026')
  expect(await screen.findByText('Nenosiri limebadilishwa.')).toBeInTheDocument()
})

test('the two new passwords must match', async () => {
  await fillAccount('ya-zamani-123', 'mpya-kabisa-2026', 'mpya-tofauti-2026')
  expect(authService.changePassword).not.toHaveBeenCalled()
  expect(screen.getByText('Manenosiri mapya hayalingani.')).toBeInTheDocument()
})

test('a new password needs 8 characters', async () => {
  await fillAccount('ya-zamani-123', 'fupi', 'fupi')
  expect(authService.changePassword).not.toHaveBeenCalled()
  expect(screen.getByText('Nenosiri jipya liwe na herufi 8 au zaidi.')).toBeInTheDocument()
})

test('says so when the current password is wrong', async () => {
  vi.mocked(authService.changePassword).mockRejectedValue({ response: { status: 400, data: { detail: { code: 'wrong_password' } } } })
  await fillAccount('si-sahihi', 'mpya-kabisa-2026', 'mpya-kabisa-2026')
  expect(await screen.findByText('Nenosiri la sasa si sahihi.')).toBeInTheDocument()
})

test('an admin sets a new password for a staff member', async () => {
  const user = userEvent.setup()
  renderWithProviders(<UsersAdmin />)
  await screen.findByText('Mhariri')
  await user.click(screen.getByRole('button', { name: 'Hariri' }))
  await user.type(screen.getByLabelText('Nenosiri jipya'), 'imewekwa-na-admin')
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(usersService.setPassword).toHaveBeenCalledWith(7, 'imewekwa-na-admin')
})
