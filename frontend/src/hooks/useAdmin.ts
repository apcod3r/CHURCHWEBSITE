import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../services/admin.service'
import type { AdminResource } from '../services/admin.service'
import { useContactMessages, usePrayerRequests } from './useContent'

/** The admin's lists include drafts and hidden items; saving refreshes the admin and the website. */
export function useAdminList<T = Record<string, unknown>>(r: AdminResource) {
  return useQuery({ queryKey: ['admin', r], queryFn: () => adminService.list<T>(r) })
}

export function useAdminItem<T = Record<string, unknown>>(r: AdminResource, id: number | null) {
  return useQuery({ queryKey: ['admin', r, id], queryFn: () => adminService.get<T>(r, id as number), enabled: id !== null })
}

function useRefresh(r: AdminResource) {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: ['admin', r] })
    void qc.invalidateQueries({ queryKey: [r] })
  }
}

export function useSaveItem<T = Record<string, unknown>>(r: AdminResource) {
  const refresh = useRefresh(r)
  return useMutation({
    mutationFn: ({ id, body }: { id: number | null; body: unknown }) => adminService.save<T>(r, id, body),
    onSuccess: refresh,
  })
}

export function useRemoveItem(r: AdminResource) {
  const refresh = useRefresh(r)
  return useMutation({ mutationFn: (id: number) => adminService.remove(r, id), onSuccess: refresh })
}

/**
 * New messages and prayer requests still waiting, for the sidebar. Counted from the inbox
 * lists (no separate server endpoint), refreshed every minute.
 */
export function useUnreadCounts() {
  const messages = useContactMessages()
  const prayers = usePrayerRequests()
  const rows = (d: unknown) => (Array.isArray(d) ? (d as Record<string, unknown>[]) : [])
  return {
    messages: rows(messages.data).filter((m) => !m.is_read).length,
    prayers: rows(prayers.data).filter((p) => p.status !== 'prayed').length,
  }
}
