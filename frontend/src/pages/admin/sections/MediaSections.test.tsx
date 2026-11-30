import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { adminService } from '../../../services/admin.service'
import { mediaService } from '../../../services/content.service'
import SermonsAdmin from './SermonsAdmin'
import PhotosAdmin from './PhotosAdmin'

vi.mock('../../../services/admin.service', () => ({
  adminService: { list: vi.fn(), get: vi.fn(), save: vi.fn(), remove: vi.fn() },
}))
vi.mock('../../../services/content.service', () => ({ mediaService: { upload: vi.fn() } }))

beforeEach(() => {
  vi.mocked(adminService.list).mockReset().mockResolvedValue([])
  vi.mocked(adminService.save).mockReset().mockResolvedValue({ id: 9 })
  vi.mocked(mediaService.upload).mockReset()
})

test('Sermons: a YouTube link shows a preview; other links are explained', async () => {
  const user = userEvent.setup()
  const { container } = renderWithProviders(<SermonsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Mahubiri/ }))
  const link = screen.getByLabelText(/^Kiungo cha video ya YouTube au Facebook/)
  await user.type(link, 'https://youtu.be/dQw4w9WgXcQ')
  expect(document.querySelector('iframe')?.getAttribute('src')).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
  await user.clear(link)
  await user.type(link, 'https://example.com/video')
  expect(screen.getByText('Kiungo hiki si video ya YouTube wala Facebook.')).toBeInTheDocument()
  void container
})

test('Sermons: the audio picker refuses files that are not MP3', async () => {
  const user = userEvent.setup({ applyAccept: false })
  renderWithProviders(<SermonsAdmin />)
  await user.click(await screen.findByRole('button', { name: /Ongeza Mahubiri/ }))
  await user.upload(screen.getByLabelText('Sauti ya mahubiri (MP3)'), new File(['x'], 'sauti.wav', { type: 'audio/wav' }))
  expect(screen.getByText('Chagua faili la MP3.')).toBeInTheDocument()
  expect(mediaService.upload).not.toHaveBeenCalled()
})

const album = {
  id: 4, title_sw: 'Pasaka 2026', title_en: 'Easter 2026', category: 'ibada', date: '2026-04-05', published: true,
  cover_image: '/media/files/a.jpg',
  photos: [
    { url: '/media/files/a.jpg', caption_sw: null, caption_en: null, sort_order: 0 },
    { url: '/media/files/b.jpg', caption_sw: null, caption_en: null, sort_order: 1 },
  ],
}

async function openAlbum() {
  vi.mocked(adminService.list).mockResolvedValue([album])
  const user = userEvent.setup()
  renderWithProviders(<PhotosAdmin />)
  const row = (await screen.findByText('Pasaka 2026')).closest('.a-row') as HTMLElement
  await user.click(within(row).getByRole('button', { name: 'Badilisha' }))
  return user
}

const sentPhotos = () => (vi.mocked(adminService.save).mock.calls[0][2] as { photos: { url: string; sort_order: number }[] }).photos

test('Photos: adding photos to an existing album sends them on save', async () => {
  vi.mocked(mediaService.upload).mockResolvedValue({ filename: 'c.jpg', url: '/media/files/c.jpg', size: 10 })
  const user = await openAlbum()
  await user.upload(screen.getByLabelText('Ongeza picha'), [new File(['c'], 'c.jpg', { type: 'image/jpeg' })])
  await screen.findByAltText('Picha 3')
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(adminService.save).toHaveBeenCalledWith('gallery', 4, expect.anything())
  expect(sentPhotos().map((p) => p.url)).toEqual(['/media/files/a.jpg', '/media/files/b.jpg', '/media/files/c.jpg'])
})

test('Photos: removing a photo drops it from the payload', async () => {
  const user = await openAlbum()
  await user.click(screen.getAllByRole('button', { name: 'Ondoa picha hii' })[0])
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(sentPhotos().map((p) => p.url)).toEqual(['/media/files/b.jpg'])
})

test('Photos: reorder changes sort_order', async () => {
  const user = await openAlbum()
  await user.click(screen.getAllByRole('button', { name: 'Sogeza juu' })[1])
  await user.click(screen.getByRole('button', { name: 'Hifadhi rasimu' }))
  expect(sentPhotos()).toEqual([
    expect.objectContaining({ url: '/media/files/b.jpg', sort_order: 0 }),
    expect.objectContaining({ url: '/media/files/a.jpg', sort_order: 1 }),
  ])
})
