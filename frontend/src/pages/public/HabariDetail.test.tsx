import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import { newsService } from '../../services/content.service'
import HabariDetail from './HabariDetail'

vi.mock('../../services/content.service', () => ({
  newsService: { get: vi.fn() },
}))

const ARTICLE = {
  id: 5,
  title_sw: 'Habari Njema',
  title_en: 'Good News',
  excerpt_sw: 'Muhtasari',
  excerpt_en: 'Summary',
  content_sw: 'Aya ya kwanza\n\nAya ya pili',
  content_en: 'First paragraph\n\nSecond paragraph',
  category: 'matangazo',
  author: 'Mch. Juma',
  published_at: '2026-11-29',
  image: null,
}

function renderAt(route: string, lang: 'sw' | 'en' = 'sw') {
  return renderWithProviders(
    <Routes>
      <Route path="/habari/:id" element={<HabariDetail />} />
    </Routes>,
    { route, lang },
  )
}

beforeEach(() => {
  vi.mocked(newsService.get).mockReset()
})

test('shows title, author and full text with line breaks', async () => {
  vi.mocked(newsService.get).mockResolvedValue(ARTICLE)
  renderAt('/habari/5')
  expect(await screen.findByRole('heading', { level: 1, name: 'Habari Njema' })).toBeInTheDocument()
  expect(screen.getByText(/Mch\. Juma/)).toBeInTheDocument()
  const body = screen.getByText(/Aya ya kwanza/)
  expect(body.textContent).toBe('Aya ya kwanza\n\nAya ya pili')
  expect(body.className).toContain('whitespace-pre-line')
  expect(newsService.get).toHaveBeenCalledWith(5)
})

test('shows english fields when lang is en', async () => {
  vi.mocked(newsService.get).mockResolvedValue(ARTICLE)
  renderAt('/habari/5', 'en')
  expect(await screen.findByRole('heading', { level: 1, name: 'Good News' })).toBeInTheDocument()
  expect(screen.getByText(/First paragraph/)).toBeInTheDocument()
})

test('shows not found for a bad id', async () => {
  renderAt('/habari/abc')
  expect(await screen.findByText('Habari hii haipatikani.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Rudi kwenye habari zote/ })).toHaveAttribute('href', '/habari')
  expect(newsService.get).not.toHaveBeenCalled()
})

test('shows not found when the API returns 404', async () => {
  vi.mocked(newsService.get).mockRejectedValue({ isAxiosError: true, response: { status: 404 } })
  renderAt('/habari/99')
  expect(await screen.findByText('Habari hii haipatikani.')).toBeInTheDocument()
})

test('shows a load error, not "not found", when the server fails', async () => {
  vi.mocked(newsService.get).mockRejectedValue({ isAxiosError: true, response: { status: 500 } })
  renderAt('/habari/7')
  // a server error is retried twice (about 3 s) before the message shows; a 404 is not retried
  expect(await screen.findByText('Imeshindwa kupakia habari. Jaribu tena baadaye.', {}, { timeout: 8000 })).toBeInTheDocument()
  expect(newsService.get).toHaveBeenCalledTimes(3)
}, 12000)

test('a missing article is not retried', async () => {
  vi.mocked(newsService.get).mockRejectedValue({ isAxiosError: true, response: { status: 404 } })
  renderAt('/habari/98')
  expect(await screen.findByText('Habari hii haipatikani.')).toBeInTheDocument()
  expect(newsService.get).toHaveBeenCalledTimes(1)
})
