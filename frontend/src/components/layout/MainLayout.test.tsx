import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { siteSettingsService } from '../../services/content.service'
import MainLayout from './MainLayout'

vi.mock('../../services/content.service', () => ({
  siteSettingsService: { get: vi.fn() },
}))

function renderLayout() {
  return renderWithProviders(
    <Routes><Route element={<MainLayout />}><Route path="/" element={<p>Ukurasa</p>} /></Route></Routes>,
  )
}

test('public site uses the white look when Mipangilio says light', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({ theme: 'light' })
  const { container } = renderLayout()
  await screen.findByText('Ukurasa')
  await vi.waitFor(() => expect(container.querySelector('[data-site-theme="light"]')).not.toBeNull())
})

test('public site stays dark by default', async () => {
  vi.mocked(siteSettingsService.get).mockResolvedValue({})
  const { container } = renderLayout()
  await screen.findByText('Ukurasa')
  await new Promise((r) => setTimeout(r, 20))
  expect(container.querySelector('[data-site-theme="dark"]')).not.toBeNull()
})
