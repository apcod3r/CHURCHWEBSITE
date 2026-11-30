import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUndoableRemove } from '../../../lib/undoContext'
import { adminService } from '../../../services/admin.service'
import type { AdminResource } from '../../../services/admin.service'
import { useQueryClient } from '@tanstack/react-query'
import ConfirmDialog from './ConfirmDialog'

type Row = { id: number; [key: string]: unknown }

/**
 * What every admin list does: status tabs with counts, search in the screen language,
 * and "Remove" = confirm, hide at once, real removal after 10 s unless Undo is pressed.
 */
export function useListControls<T extends Row>(r: AdminResource, items: T[], opts: {
  visibleField: 'published' | 'is_active'; titleOf: (item: T) => string; searchText?: (item: T) => string
  confirmKey: string
}) {
  const { t } = useTranslation('admin')
  const qc = useQueryClient()
  const undo = useUndoableRemove()
  const [tab, setTab] = useState<'all' | 'live' | 'draft'>('all')
  const [search, setSearch] = useState('')
  const [asking, setAsking] = useState(null as T | null)

  const present = items.filter((i) => !undo.isPending(`${r}:${i.id}`))
  const live = present.filter((i) => !!i[opts.visibleField])
  const shown = useMemo(() => {
    const byTab = tab === 'live' ? live : tab === 'draft' ? present.filter((i) => !i[opts.visibleField]) : present
    const q = search.trim().toLowerCase()
    const text = opts.searchText ?? opts.titleOf
    return q ? byTab.filter((i) => text(i).toLowerCase().includes(q)) : byTab
  }, [present, live, tab, search, opts])

  const tabs = [
    { key: 'all' as const, count: present.length },
    { key: 'live' as const, count: live.length },
    { key: 'draft' as const, count: present.length - live.length },
  ]

  function confirmRemove() {
    const item = asking
    setAsking(null)
    if (!item) return
    undo.remove({
      key: `${r}:${item.id}`,
      label: opts.titleOf(item),
      run: () => adminService.remove(r, item.id),
      onDone: () => {
        void qc.invalidateQueries({ queryKey: ['admin', r] })
        void qc.invalidateQueries({ queryKey: [r] })
      },
    })
  }

  const dialog = (
    <ConfirmDialog open={!!asking} title={t(`${opts.confirmKey}.confirmTitle`)} body={t(`${opts.confirmKey}.confirmBody`)}
      confirmLabel={t(`${opts.confirmKey}.confirmYes`)} cancelLabel={t('common.cancel')}
      onConfirm={confirmRemove} onCancel={() => setAsking(null)} tone="danger" />
  )

  return { tab, setTab, tabs, search, setSearch, shown, askRemove: setAsking, dialog }
}
