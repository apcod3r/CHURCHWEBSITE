import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { friendlyErrorKey } from './friendlyError'
import { UNDO_DELAY_MS, UndoContext } from './undoContext'
import type { RemoveOpts, UndoCtx } from './undoContext'

type Pending = RemoveOpts & { timer: ReturnType<typeof setTimeout> }

/**
 * Holds removals for 10 seconds with an "Undo" bar. Lives above the admin's pages, so a
 * removal still happens after moving to another page. When the provider goes away (tab
 * closed), all timers are cleared and nothing is removed.
 */
export function UndoProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation('admin')
  const pending = useRef(new Map<string, Pending>())
  const [shown, setShown] = useState([] as { key: string; label: string }[])
  const [error, setError] = useState<string | null>(null)

  const sync = () => setShown([...pending.current.values()].map(({ key, label }) => ({ key, label })))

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

  const value = useMemo<UndoCtx>(() => ({ remove, isPending: (key) => shown.some((s) => s.key === key) }), [remove, shown])
  const latest = shown[shown.length - 1]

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
