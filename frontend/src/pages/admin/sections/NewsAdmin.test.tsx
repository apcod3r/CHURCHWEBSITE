import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { adminService } from '../../../services/admin.service'
import NewsAdmin from './NewsAdmin'
import NewsForm from './NewsForm'

vi.mock('../../../services/admin.service', () => ({
  adminService: { list: vi.fn(), get: vi.fn(), save: vi.fn(), remove: vi.fn() },
}))
vi.mock('../../../services/content.service', () => ({ mediaService: { upload: vi.fn() } }))
vi.mock('../../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 1, name: 'Neema K.', role: 'editor' } }) }))

const item = (over: Record<string, unknown>) => ({
  id: 1, title_sw: 'Habari', title_en: 'News', excerpt_sw: 'm', excerpt_en: 's', content_sw: '<p>c</p>', content_en: '<p>c</p>',
  category: 'matukio', author: 'Neema', published_at: '2026-11-26', image: null, featured: false, published: true, ...over,
})

beforeEach(() => {
  vi.mocked(adminService.list).mockReset().mockResolvedValue([
    item({ id: 1, title_sw: 'Ibada ya Vijana', title_en: 'Youth Service', published: true }),
    item({ id: 2, title_sw: 'Mavuno ya Shukrani', title_en: 'Harvest Thanksgiving', published: false }),
  ])
  vi.mocked(adminService.save).mockReset().mockResolvedValue(item({ id: 9 }))
  vi.mocked(adminService.remove).mockReset().mockResolvedValue(undefined)
})

function renderList() {
  return renderWithProviders(<Routes><Route path="/admin/news" element={<NewsAdmin />} /></Routes>, { route: '/admin/news' })
}

test('draft appears with "Not published yet" pill', async () => {
  renderList()
  const row = (await screen.findByText('Mavuno ya Shukrani')).closest('.a-row') as HTMLElement
  expect(row.textContent).toContain('Bado haijachapishwa')
  expect(adminService.list).toHaveBeenCalledWith('news')
})

test('tabs filter live and draft', async () => {
  const user = userEvent.setup()
  renderList()
  await screen.findByText('Ibada ya Vijana')
  await user.click(screen.getByRole('tab', { name: /Bado hazijachapishwa \(1\)/ }))
  expect(screen.queryByText('Ibada ya Vijana')).not.toBeInTheDocument()
  expect(screen.getByText('Mavuno ya Shukrani')).toBeInTheDocument()
  await user.click(screen.getByRole('tab', { name: /Zinaonekana kwenye tovuti \(1\)/ }))
  expect(screen.getByText('Ibada ya Vijana')).toBeInTheDocument()
  expect(screen.queryByText('Mavuno ya Shukrani')).not.toBeInTheDocument()
})

test('search matches title in the current language', async () => {
  const user = userEvent.setup()
  renderWithProviders(<Routes><Route path="/admin/news" element={<NewsAdmin />} /></Routes>, { route: '/admin/news', lang: 'en' })
  await screen.findByText('Youth Service')
  await user.type(screen.getByRole('searchbox'), 'harvest')
  expect(screen.queryByText('Youth Service')).not.toBeInTheDocument()
  expect(screen.getByText('Harvest Thanksgiving')).toBeInTheDocument()
})

test('remove hides row and shows undo bar', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  renderList()
  const row = (await screen.findByText('Ibada ya Vijana')).closest('.a-row') as HTMLElement
  await user.click(row.querySelector('.a-btn-danger') as HTMLElement)
  await user.click(screen.getByRole('button', { name: 'Ndiyo, ondoa' }))
  expect(screen.queryByText('Ibada ya Vijana', { selector: '.a-row-title' })).not.toBeInTheDocument()
  expect(screen.getByRole('status').textContent).toContain('Ibada ya Vijana')
  expect(adminService.remove).not.toHaveBeenCalled()
  await act(async () => { vi.advanceTimersByTime(10_000) })
  expect(adminService.remove).toHaveBeenCalledWith('news', 1)
  vi.useRealTimers()
})

function renderNewForm() {
  return renderWithProviders(
    <Routes>
      <Route path="/admin/news/new" element={<NewsForm />} />
      <Route path="/admin/news" element={<p>Orodha</p>} />
    </Routes>,
    { route: '/admin/news/new' },
  )
}

test('publish blocked until English is filled and ticked', async () => {
  const user = userEvent.setup()
  renderNewForm()
  await user.type(await screen.findByLabelText('Kichwa (Kiswahili)'), 'Ibada ya Vijana')
  await user.type(screen.getByLabelText('Muhtasari mfupi unaoonekana kwenye orodha ya habari (Kiswahili)'), 'Vijana wote wanakaribishwa')
  const publish = screen.getByRole('button', { name: 'Chapisha sasa' })
  expect(publish).toBeDisabled()
  await user.type(screen.getByLabelText('Kichwa (English)'), 'Youth Service')
  await user.type(screen.getByLabelText('Muhtasari mfupi unaoonekana kwenye orodha ya habari (English)'), 'All youth welcome')
  expect(publish).toBeDisabled() // the story is still empty and nothing is ticked
})

test('save draft with Swahili only succeeds', async () => {
  const user = userEvent.setup()
  renderNewForm()
  await user.type(await screen.findByLabelText('Kichwa (Kiswahili)'), 'Ibada ya Vijana')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('news', null, expect.objectContaining({
    title_sw: 'Ibada ya Vijana', published: false, category: 'matukio',
  }))
  expect(await screen.findByText('Orodha')).toBeInTheDocument()
})
