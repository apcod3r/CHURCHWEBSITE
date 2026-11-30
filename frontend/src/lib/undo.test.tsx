import { useEffect } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Link, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import '../i18n'
import i18n from '../i18n'
import { UndoProvider } from './undo'
import { UNDO_DELAY_MS, useUndoableRemove } from './undoContext'

beforeEach(() => { vi.useFakeTimers(); void i18n.changeLanguage('sw') })
afterEach(() => vi.useRealTimers())

const holder: { api?: ReturnType<typeof useUndoableRemove> } = {}
function Grab() {
  const ctx = useUndoableRemove()
  useEffect(() => { holder.api = ctx })
  return null
}
const api = { remove: (o: Parameters<ReturnType<typeof useUndoableRemove>['remove']>[0]) => holder.api!.remove(o), isPending: (k: string) => holder.api!.isPending(k) }

function renderProvider(extra?: React.ReactNode) {
  return render(<MemoryRouter><UndoProvider><Grab />{extra}</UndoProvider></MemoryRouter>)
}

test('hides the row at once and calls run after 10 s', async () => {
  const run = vi.fn().mockResolvedValue(undefined)
  renderProvider()
  act(() => api.remove({ key: 'news:1', label: 'Habari ya Pasaka', run }))
  expect(api.isPending('news:1')).toBe(true)
  expect(screen.getByText(/Habari ya Pasaka/)).toBeInTheDocument()
  await act(async () => { vi.advanceTimersByTime(UNDO_DELAY_MS - 1) })
  expect(run).not.toHaveBeenCalled()
  await act(async () => { vi.advanceTimersByTime(1) })
  expect(run).toHaveBeenCalledTimes(1)
})

test('undo cancels', async () => {
  const run = vi.fn().mockResolvedValue(undefined)
  renderProvider()
  act(() => api.remove({ key: 'news:1', label: 'Habari', run }))
  await act(async () => { screen.getByRole('button', { name: 'Rudisha' }).click() })
  expect(api.isPending('news:1')).toBe(false)
  await act(async () => { vi.advanceTimersByTime(UNDO_DELAY_MS * 2) })
  expect(run).not.toHaveBeenCalled()
})

test('pending removal survives page change', async () => {
  const run = vi.fn().mockResolvedValue(undefined)
  render(
    <MemoryRouter initialEntries={['/a']}>
      <UndoProvider>
        <Grab />
        <Routes>
          <Route path="/a" element={<Link to="/b">kwenda B</Link>} />
          <Route path="/b" element={<p>Ukurasa B</p>} />
        </Routes>
      </UndoProvider>
    </MemoryRouter>,
  )
  act(() => api.remove({ key: 'news:2', label: 'Tangazo', run }))
  await act(async () => { screen.getByText('kwenda B').click() })
  expect(screen.getByText('Ukurasa B')).toBeInTheDocument()
  expect(screen.getByText(/Tangazo/)).toBeInTheDocument()
  await act(async () => { vi.advanceTimersByTime(UNDO_DELAY_MS) })
  expect(run).toHaveBeenCalledTimes(1)
})

test('unmount sends nothing', async () => {
  const run = vi.fn().mockResolvedValue(undefined)
  const { unmount } = renderProvider()
  act(() => api.remove({ key: 'news:3', label: 'Habari', run }))
  unmount()
  await act(async () => { vi.advanceTimersByTime(UNDO_DELAY_MS * 2) })
  expect(run).not.toHaveBeenCalled()
})

test('failed run brings the item back', async () => {
  const run = vi.fn().mockRejectedValue({ request: {} })
  renderProvider()
  act(() => api.remove({ key: 'news:4', label: 'Habari', run }))
  await act(async () => { vi.advanceTimersByTime(UNDO_DELAY_MS) })
  expect(api.isPending('news:4')).toBe(false)
  expect(screen.getByText('Hatukuweza kufikia tovuti. Angalia intaneti yako kisha ujaribu tena.')).toBeInTheDocument()
})

void userEvent
