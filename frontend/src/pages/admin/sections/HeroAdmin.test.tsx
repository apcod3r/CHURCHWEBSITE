import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import { heroService, verseService } from '../../../services/content.service'
import HeroAdmin from './HeroAdmin'

vi.mock('../../../services/content.service', () => ({
  heroService: { get: vi.fn(), update: vi.fn() },
  verseService: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  mediaService: { upload: vi.fn() },
}))

const SAVED = {
  church_name_sw: 'Kanisa la Moravian', church_name_en: 'Moravian Church',
  tagline_sw: 'Mbeya', tagline_en: 'Mbeya', subtitle_sw: 'Karibu', subtitle_en: 'Welcome',
  btn1_label_sw: 'Huduma Zetu', btn1_label_en: 'Our Ministries', btn1_href: '/programu',
  btn2_label_sw: 'Tazama Mahubiri', btn2_label_en: 'Watch Sermons', btn2_href: '/media',
  bg_type: 'single', bg_images: [{ url: '/media/files/a.jpg', focus_x: 50, focus_y: 50 }],
  overlay_opacity: 0.75, overlay_color: '#020817', text_position: 'left', slider_interval: 5, today_verse: null,
}

beforeEach(() => {
  vi.mocked(heroService.get).mockReset().mockResolvedValue(SAVED)
  vi.mocked(heroService.update).mockReset().mockResolvedValue(SAVED)
  vi.mocked(verseService.list).mockReset().mockResolvedValue({ items: [], total: 0, page: 1, per_page: 100, pages: 1 })
  vi.mocked(verseService.create).mockReset().mockResolvedValue({})
})

test('the previews follow the unsaved text position', async () => {
  const user = userEvent.setup()
  renderWithProviders(<HeroAdmin />)
  await user.click(await screen.findByRole('button', { name: 'Kulia' }))
  const blocks = [...document.querySelectorAll('[data-position]')].map((b) => (b as HTMLElement).dataset.position)
  expect(blocks).toEqual(['right', 'right'])
  expect(heroService.update).not.toHaveBeenCalled()
})

test('Restore previous throws away the edits', async () => {
  const user = userEvent.setup()
  renderWithProviders(<HeroAdmin />)
  const name = await screen.findByLabelText('Jina la kanisa (Kiswahili)')
  await user.clear(name)
  await user.type(name, 'Jina Jipya')
  await user.click(screen.getByRole('button', { name: 'Rudisha ya awali' }))
  expect(screen.getByLabelText('Jina la kanisa (Kiswahili)')).toHaveValue('Kanisa la Moravian')
})

test('Publish changes sends the photos with their focus points', async () => {
  const user = userEvent.setup()
  renderWithProviders(<HeroAdmin />)
  const picker = await screen.findByRole('button', { name: /Picha 1/ })
  fireEvent.keyDown(picker, { key: 'ArrowRight' })
  const publish = screen.getByRole('button', { name: 'Chapisha mabadiliko' })
  expect(publish).toBeEnabled()
  await user.click(publish)
  expect(vi.mocked(heroService.update).mock.calls[0][0]).toEqual(expect.objectContaining({
    bg_images: [{ url: '/media/files/a.jpg', focus_x: 55, focus_y: 50 }], bg_type: 'single', text_position: 'left',
  }))
  expect(await screen.findByText('Mabadiliko yamechapishwa kwenye tovuti.')).toBeInTheDocument()
})

test('changed words wait for the other-language tick', async () => {
  const user = userEvent.setup()
  renderWithProviders(<HeroAdmin />)
  await user.type(await screen.findByLabelText(/^Maneno mafupi ya juu \(Kiswahili\)/), ' leo')
  expect(screen.getByRole('button', { name: 'Chapisha mabadiliko' })).toBeDisabled()
})

test('a Bible verse needs both languages before it is saved', async () => {
  const user = userEvent.setup()
  renderWithProviders(<HeroAdmin />)
  await user.click(await screen.findByRole('tab', { name: 'Mistari ya Biblia' }))
  await user.click(await screen.findByRole('button', { name: /Ongeza Mstari/ }))
  await user.type(screen.getByLabelText('Mstari (Kiswahili)'), 'Bwana ndiye mchungaji wangu')
  expect(screen.getByRole('button', { name: 'Hifadhi' })).toBeDisabled()
})

test('clearing words in both languages really clears them', async () => {
  const user = userEvent.setup()
  renderWithProviders(<HeroAdmin />)
  await user.clear(await screen.findByLabelText(/^Kitufe cha pili \(Kiswahili\)/))
  await user.clear(screen.getByLabelText(/^Kitufe cha pili \(English\)/))
  await user.click(screen.getByRole('checkbox'))
  await user.click(screen.getByRole('button', { name: 'Chapisha mabadiliko' }))
  expect(vi.mocked(heroService.update).mock.calls[0][0]).toEqual(expect.objectContaining({ btn2_label_sw: '', btn2_label_en: '' }))
})
