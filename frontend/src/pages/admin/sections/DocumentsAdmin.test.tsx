import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { documentsService, mediaService } from '../../../services/content.service'
import DocumentsAdmin from './DocumentsAdmin'

vi.mock('../../../services/content.service', () => ({
  documentsService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  mediaService: { upload: vi.fn() },
  translateText: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(documentsService.list).mockReset().mockResolvedValue([])
  vi.mocked(documentsService.create).mockReset().mockResolvedValue({})
  vi.mocked(mediaService.upload).mockReset().mockResolvedValue({ filename: 'a.pdf', url: '/media/files/a.pdf', size: 1_100_000 })
})

test('lists hidden documents too', async () => {
  vi.mocked(documentsService.list).mockResolvedValue([
    { id: 1, title_sw: 'Sera za Kanisa', title_en: 'Policies', file_url: '/media/files/s.pdf', file_size: 1000, published: false },
  ])
  renderWithProviders(<DocumentsAdmin />)
  expect(await screen.findByText('Sera za Kanisa')).toBeInTheDocument()
  expect(screen.getByText('Imefichwa')).toBeInTheDocument()
  expect(documentsService.list).toHaveBeenCalledWith({ include_drafts: true })
})

test('uploads a PDF and saves the document', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProviders(<DocumentsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Nyaraka/ }))
  const titles = screen.getAllByPlaceholderText('Jina la nyaraka...')
  await user.type(titles[0], 'Katiba ya Kanisa')
  await user.type(titles[1], 'Church Constitution')
  const file = new File(['%PDF-1.4'], 'katiba.pdf', { type: 'application/pdf' })
  await user.upload(container.ownerDocument.querySelector('input[type=file]') as HTMLInputElement, file)
  expect(await screen.findByText(/katiba\.pdf/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(vi.mocked(documentsService.create).mock.calls[0][0]).toMatchObject({
    title_sw: 'Katiba ya Kanisa', title_en: 'Church Constitution',
    file_url: '/media/files/a.pdf', file_size: 1_100_000,
  })
})

test('does not save without a file', async () => {
  const user = userEvent.setup()
  renderWithProviders(<DocumentsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Nyaraka/ }))
  await user.type(screen.getAllByPlaceholderText('Jina la nyaraka...')[0], 'Katiba')
  await user.click(screen.getByRole('button', { name: 'Hifadhi' }))
  expect(documentsService.create).not.toHaveBeenCalled()
})

test('refuses a file that is not a PDF', async () => {
  const user = userEvent.setup({ applyAccept: false })
  const { container } = renderWithProviders(<DocumentsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Nyaraka/ }))
  const file = new File(['hello'], 'picha.png', { type: 'image/png' })
  await user.upload(container.ownerDocument.querySelector('input[type=file]') as HTMLInputElement, file)
  expect(await screen.findByText('Chagua faili la PDF.')).toBeInTheDocument()
  expect(mediaService.upload).not.toHaveBeenCalled()
})
