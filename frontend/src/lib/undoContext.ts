import { createContext, useContext } from 'react'

/** A removal is sent to the server this long after "Remove", unless Undo is pressed. */
export const UNDO_DELAY_MS = 10_000

export type RemoveOpts = { key: string; label: string; run: () => Promise<void>; onDone?: () => void }
export type UndoCtx = { remove(opts: RemoveOpts): void; isPending(key: string): boolean }

export const UndoContext = createContext<UndoCtx | null>(null)

/** Remove something with a 10-second "Undo" (needs <UndoProvider> from lib/undo). */
export function useUndoableRemove(): UndoCtx {
  const ctx = useContext(UndoContext)
  if (!ctx) throw new Error('useUndoableRemove needs <UndoProvider>')
  return ctx
}
