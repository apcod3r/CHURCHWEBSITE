import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import AdminLogin from './Login'

const login = vi.fn()
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ login, isAuthenticated: false, user: null, loading: false }),
}))

test('wrong password shows a plain sentence', async () => {
  login.mockRejectedValue({ response: { status: 401, data: { detail: 'Invalid credentials.' } } })
  const user = userEvent.setup()
  renderWithProviders(<AdminLogin />)
  await user.type(screen.getByLabelText('Barua pepe'), 'mtu@example.org')
  await user.type(screen.getByLabelText('Nenosiri'), 'si-sahihi')
  await user.click(screen.getByRole('button', { name: 'Ingia' }))
  expect(await screen.findByText('Barua pepe au nenosiri si sahihi. Jaribu tena.')).toBeInTheDocument()
})

test('no internet shows the offline sentence', async () => {
  login.mockRejectedValue({ request: {} })
  const user = userEvent.setup()
  renderWithProviders(<AdminLogin />)
  await user.type(screen.getByLabelText('Barua pepe'), 'mtu@example.org')
  await user.type(screen.getByLabelText('Nenosiri'), 'nenosiri-langu')
  await user.click(screen.getByRole('button', { name: 'Ingia' }))
  expect(await screen.findByText('Hatukuweza kufikia tovuti. Angalia intaneti yako kisha ujaribu tena.')).toBeInTheDocument()
})

test('the page can be read in English', () => {
  renderWithProviders(<AdminLogin />, { lang: 'en' })
  expect(screen.getByRole('heading', { name: 'Sign in to the Panel' })).toBeInTheDocument()
})
