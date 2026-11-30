import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { friendlyErrorKey } from './friendlyError'

/** A removal is sent to the server this long after "Remove", unless Undo is pressed. */
export const UNDO_DELAY_MS = 10_000

type Pending = { key: string; label: string; run: () => Promise<void>; onDone?: () => void; timer: ReturnType<typeof setTimeout> }
type RemoveOpts = { key: string; label: string; run: () => Promise<void>; onDone?: () => void }
type Ctx = { remove(opts: RemoveOpts): void; isPending(key: string): boolean }

const UndoContext = createContext<Ctx | null>(null)

/**
 * Holds removals for 10 seconds with an "Undo" bar. Lives above the admin's pages, so a
 * removal still happens after moving to another page. When the provider goes away (tab
 * closed), all timers are cleared and nothing is removed.
 */
export function UndoProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation('admin')
  const pending = useRef(new Map<string, Pending>())
  const [keys, setKeys] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const sync = () => setKeys([...pending.current.keys()])

  useEffect(() => {
    const map = pending.current
    return () => { map.forEach((p) => clearTimeout(p.timer)); map.clear() }
  }, [])

  const remove = useCallback((opts: RemoveOpts) => {
    const existing = pending.current.get(opts.key)
    if (existing) clearTimeout(existing.timer)
    setError(null)
    const timer = setTimeout(async () => {
      const item = pending.current.get(opts.key)
      if (!item) return
      try {
        await item.run()
        item.onDone?.()
      } catch (err) {
        setError(friendlyErrorKey(err))
      } finally {
        pending.current.delete(opts.key)
        sync()
      }
    }, UNDO_DELAY_MS)
    pending.current.set(opts.key, { ...opts, timer })
    sync()
  }, [])

  const undo = useCallback((key: string) => {
    const item = pending.current.get(key)
    if (!item) return
    clearTimeout(item.timer)
    pending.current.delete(key)
    sync()
  }, [])

  const value = useMemo<Ctx>(() => ({ remove, isPending: (key) => keys.includes(key) }), [remove, keys])
  const latest = keys.length ? pending.current.get(keys[keys.length - 1]) : undefined

  return (
    <UndoContext.Provider value={value}>
      {children}
      {(latest || error) && (
        <div role="status" className="a-undo-bar">
          {latest ? (
            <>
              <span>{t('undo.removed', { label: latest.label })}</span>
              <button type="button" onClick={() => undo(latest.key)}>{t('common.undo')}</button>
            </>
          ) : (
            <span>{t(error as string)}</span>
          )}
        </div>
      )}
    </UndoContext.Provider>
  )
}

export function useUndoableRemove(): Ctx {
  const ctx = useContext(UndoContext)
  if (!ctx) throw new Error('useUndoableRemove needs <UndoProvider>')
  return ctx
}
