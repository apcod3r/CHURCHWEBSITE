import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import i18n from '../../i18n'
import { renderWithProviders } from '../../test/renderWithProviders'
import LanguageSwitch from './LanguageSwitch'

test('switching to English changes and remembers the language', async () => {
  const user = userEvent.setup()
  renderWithProviders(<LanguageSwitch />, { lang: 'sw' })
  await user.click(screen.getByRole('button', { name: 'English' }))
  expect(i18n.language).toBe('en')
  expect(localStorage.getItem('kanisa-lang')).toBe('en')
  expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
})
