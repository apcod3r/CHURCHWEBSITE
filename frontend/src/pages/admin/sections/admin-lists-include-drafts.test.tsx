import type { ComponentType } from 'react'
import { expect, test, vi } from 'vitest'
import { renderWithProviders } from '../../../test/renderWithProviders'
import * as content from '../../../services/content.service'
import NewsAdmin from './NewsAdmin'
import EventsAdmin from './EventsAdmin'
import MediaAdmin from './MediaAdmin'
import ProgramsAdmin from './ProgramsAdmin'
import GalleryAdmin from './GalleryAdmin'
import BranchesAdmin from './BranchesAdmin'

const { svc } = vi.hoisted(() => {
  const empty = { items: [], total: 0, page: 1, per_page: 50, pages: 0 }
  return {
    svc: () => ({ list: vi.fn().mockResolvedValue(empty), create: vi.fn(), update: vi.fn(), remove: vi.fn() }),
  }
})

vi.mock('../../../services/content.service', () => ({
  newsService: svc(),
  eventsService: svc(),
  sermonsService: svc(),
  programsService: svc(),
  galleryService: svc(),
  branchesService: svc(),
  translateText: vi.fn(),
}))

// Staff must see their drafts and hidden items, or a saved draft "disappears".
const CASES: [string, ComponentType, () => ReturnType<typeof vi.fn>][] = [
  ['NewsAdmin', NewsAdmin, () => content.newsService.list as ReturnType<typeof vi.fn>],
  ['EventsAdmin', EventsAdmin, () => content.eventsService.list as ReturnType<typeof vi.fn>],
  ['MediaAdmin', MediaAdmin, () => content.sermonsService.list as ReturnType<typeof vi.fn>],
  ['ProgramsAdmin', ProgramsAdmin, () => content.programsService.list as ReturnType<typeof vi.fn>],
  ['GalleryAdmin', GalleryAdmin, () => content.galleryService.list as ReturnType<typeof vi.fn>],
  ['BranchesAdmin', BranchesAdmin, () => content.branchesService.list as ReturnType<typeof vi.fn>],
]

test.each(CASES)('%s asks the server for drafts and hidden items', async (_name, Section, list) => {
  renderWithProviders(<Section />)
  await vi.waitFor(() => expect(list()).toHaveBeenCalled())
  expect(list().mock.calls[0][0]).toMatchObject({ include_drafts: true })
})
