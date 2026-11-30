import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { api } from '../services/api'
import { adminService } from '../services/admin.service'
import { useSaveItem, useRemoveItem } from './useAdmin'

vi.mock('../services/api', () => ({ api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

beforeEach(() => { vi.mocked(api.get).mockReset(); vi.mocked(api.post).mockReset(); vi.mocked(api.patch).mockReset() })

test('list sends include_drafts and merges pages', async () => {
  vi.mocked(api.get)
    .mockResolvedValueOnce({ data: { items: [{ id: 1 }], total: 2, page: 1, per_page: 50, pages: 2 } })
    .mockResolvedValueOnce({ data: { items: [{ id: 2 }], total: 2, page: 2, per_page: 50, pages: 2 } })
  const items = await adminService.list('news')
  expect(items).toEqual([{ id: 1 }, { id: 2 }])
  expect(api.get).toHaveBeenNthCalledWith(1, '/news/', { params: { include_drafts: true, per_page: 50, page: 1 } })
  expect(api.get).toHaveBeenNthCalledWith(2, '/news/', { params: { include_drafts: true, per_page: 50, page: 2 } })
})

test('list accepts a plain array too', async () => {
  vi.mocked(api.get).mockResolvedValueOnce({ data: [{ id: 7 }] })
  expect(await adminService.list('leaders')).toEqual([{ id: 7 }])
})

test('save posts when id is null and patches otherwise', async () => {
  vi.mocked(api.post).mockResolvedValue({ data: { id: 3 } })
  vi.mocked(api.patch).mockResolvedValue({ data: { id: 3 } })
  await adminService.save('events', null, { title_sw: 'A' })
  expect(api.post).toHaveBeenCalledWith('/events/', { title_sw: 'A' })
  await adminService.save('events', 3, { title_sw: 'B' })
  expect(api.patch).toHaveBeenCalledWith('/events/3', { title_sw: 'B' })
})

function wrapper(qc: QueryClient) {
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>
}

test('useSaveItem invalidates admin and public keys', async () => {
  vi.mocked(api.post).mockResolvedValue({ data: { id: 3 } })
  const qc = new QueryClient()
  const spy = vi.spyOn(qc, 'invalidateQueries')
  const { result } = renderHook(() => useSaveItem('news'), { wrapper: wrapper(qc) })
  await act(() => result.current.mutateAsync({ id: null, body: { title_sw: 'A' } }))
  await waitFor(() => expect(spy).toHaveBeenCalledWith({ queryKey: ['admin', 'news'] }))
  expect(spy).toHaveBeenCalledWith({ queryKey: ['news'] })
})

test('useRemoveItem deletes and invalidates', async () => {
  vi.mocked(api.delete).mockResolvedValue({ data: {} })
  const qc = new QueryClient()
  const spy = vi.spyOn(qc, 'invalidateQueries')
  const { result } = renderHook(() => useRemoveItem('gallery'), { wrapper: wrapper(qc) })
  await act(() => result.current.mutateAsync(5))
  expect(api.delete).toHaveBeenCalledWith('/gallery/5')
  expect(spy).toHaveBeenCalledWith({ queryKey: ['admin', 'gallery'] })
  expect(spy).toHaveBeenCalledWith({ queryKey: ['gallery'] })
})
