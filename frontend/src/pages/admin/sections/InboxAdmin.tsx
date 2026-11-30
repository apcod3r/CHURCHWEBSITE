import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { Lock, Phone } from 'lucide-react'
import {
  useContactMessages, usePrayerRequests, useUpdateMessage, useUpdatePrayer,
} from '../../../hooks/useContent'
import { contactService } from '../../../services/content.service'
import { useUndoableRemove } from '../../../lib/undoContext'
import { friendlyErrorKey } from '../../../lib/friendlyError'

type Row = { id: number; [key: string]: unknown }
type Kind = 'messages' | 'prayers'

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['minute', 60], ['hour', 3600], ['day', 86400], ['week', 604800], ['month', 2592000], ['year', 31536000],
]

/** "3 days ago" / "siku 3 zilizopita", in the screen language. */
function ago(value: unknown, lang: string, nowText: string): string {
  if (typeof value !== 'string') return ''
  const seconds = (new Date(value).getTime() - Date.now()) / 1000
  if (Math.abs(seconds) < 60) return nowText
  let unit: Intl.RelativeTimeFormatUnit = 'minute'
  let size = 60
  for (const [u, s] of STEPS) {
    if (Math.abs(seconds) >= s) { unit = u; size = s }
  }
  return new Intl.RelativeTimeFormat(lang === 'en' ? 'en' : 'sw', { numeric: 'auto' }).format(Math.round(seconds / size), unit)
}

function isWaiting(row: Row, kind: Kind) {
  return kind === 'messages' ? !row.is_read : row.status !== 'prayed'
}

/** Admin inbox: messages from the Contact page, or prayer requests (one kind per page). */
export default function InboxAdmin({ kind }: { kind: Kind }) {
  return kind === 'messages' ? <MessagesInbox /> : <PrayersInbox />
}

function MessagesInbox() {
  const { data, isLoading, isError } = useContactMessages()
  return <Inbox kind="messages" data={data} isLoading={isLoading} isError={isError} />
}

function PrayersInbox() {
  const { data, isLoading, isError } = usePrayerRequests()
  return <Inbox kind="prayers" data={data} isLoading={isLoading} isError={isError} />
}

function Inbox({ kind, data, isLoading, isError }: { kind: Kind; data: unknown; isLoading: boolean; isError: boolean }) {
  const { t, i18n } = useTranslation('admin')
  const qc = useQueryClient()
  const undo = useUndoableRemove()
  const [tab, setTab] = useState<'all' | 'waiting'>('all')
  const [openId, setOpenId] = useState(null as number | null)
  const setRead = useUpdateMessage()
  const setPrayed = useUpdatePrayer()

  const rows = ((Array.isArray(data) ? data : []) as Row[]).filter((r) => !undo.isPending(`${kind}:${r.id}`))
  const waiting = rows.filter((r) => isWaiting(r, kind))
  const shown = tab === 'waiting' ? waiting : rows
  const listKey = kind === 'messages' ? ['contact-messages'] : ['prayer-requests']
  const when = (r: Row) => ago(r.created_at, i18n.language, t('inbox.agoNow'))

  function toggle(r: Row) {
    setOpenId(openId === r.id ? null : r.id)
    if (kind === 'messages' && !r.is_read) setRead.mutate({ id: r.id, is_read: true })
  }

  function remove(r: Row) {
    undo.remove({
      key: `${kind}:${r.id}`,
      label: String(kind === 'messages' ? r.subject : r.name),
      run: () => (kind === 'messages' ? contactService.removeMessage(r.id) : contactService.removePrayer(r.id)),
      onDone: () => { void qc.invalidateQueries({ queryKey: listKey }) },
    })
  }

  const failure = setRead.error ?? setPrayed.error

  return (
    <div className="a-page">
      <h1 className="a-title">{t(`inbox.${kind}Title`)}</h1>
      <p className="a-subtitle">{t(`inbox.${kind}Help`)}</p>
      <div className="a-toolbar">
        <div role="tablist" className="a-tabs">
          <button role="tab" type="button" aria-selected={tab === 'all'} className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>
            {t('inbox.tabsAll')} ({rows.length})
          </button>
          <button role="tab" type="button" aria-selected={tab === 'waiting'} className={tab === 'waiting' ? 'on' : ''} onClick={() => setTab('waiting')}>
            {t(kind === 'messages' ? 'inbox.tabsUnread' : 'inbox.tabsWaiting')} ({waiting.length})
          </button>
        </div>
      </div>
      <InboxBody loading={isLoading} failed={isError} empty={shown.length === 0}
        emptyText={t(kind === 'messages' ? 'inbox.noMessages' : 'inbox.noPrayers')} errorText={t('inbox.loadError')}>
        {kind === 'messages'
          ? shown.map((r) => <MessageItem key={r.id} r={r} open={openId === r.id} when={when(r)} onToggle={() => toggle(r)}
              onUnread={() => setRead.mutate({ id: r.id, is_read: false })} onRemove={() => remove(r)} />)
          : shown.map((r) => <PrayerItem key={r.id} r={r} when={when(r)} onRemove={() => remove(r)}
              onToggle={() => setPrayed.mutate({ id: r.id, status: r.status === 'prayed' ? 'pending' : 'prayed' })} />)}
      </InboxBody>
      {failure && <p className="a-error" role="alert">{t(friendlyErrorKey(failure))}</p>}
    </div>
  )
}

function MessageItem({ r, open, when, onToggle, onUnread, onRemove }: {
  r: Row; open: boolean; when: string; onToggle: () => void; onUnread: () => void; onRemove: () => void
}) {
  const { t } = useTranslation('admin')
  const mail = `mailto:${String(r.email ?? '')}?subject=${encodeURIComponent(`Re: ${String(r.subject ?? '')}`)}`
  return (
    <div className={`a-inbox-item${r.is_read ? '' : ' unread'}`}>
      <button type="button" className="a-inbox-head" aria-expanded={open} onClick={onToggle}>
        <span className="a-inbox-title">{String(r.subject ?? '')}</span>
        <span className="a-row-meta">{String(r.name ?? '')} · {when}</span>
        {!r.is_read && <span className="a-pill a-pill-new">{t('inbox.unread')}</span>}
      </button>
      {open && (
        <div className="a-inbox-body">
          <p className="a-inbox-text">{String(r.message ?? '')}</p>
          <p className="a-row-meta">{t('inbox.from')}: {String(r.name ?? '')} · {String(r.email ?? '')}</p>
          {!!r.phone && <p className="a-row-meta"><Phone size={12} aria-hidden="true" /> {String(r.phone)}</p>}
          <div className="a-row-actions">
            <a className="a-btn a-btn-primary" href={mail}>{t('inbox.reply')}</a>
            <button type="button" className="a-btn" onClick={onUnread}>{t('inbox.markUnread')}</button>
            <button type="button" className="a-btn a-btn-danger" onClick={onRemove}>{t('ui.remove')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

function PrayerItem({ r, when, onToggle, onRemove }: { r: Row; when: string; onToggle: () => void; onRemove: () => void }) {
  const { t } = useTranslation('admin')
  const prayed = r.status === 'prayed'
  return (
    <div className="a-inbox-item">
      <div className="a-inbox-head a-inbox-static">
        <span className="a-inbox-title">{String(r.name ?? '')}</span>
        <span className="a-row-meta">{when}</span>
        {!!r.is_private && <span className="a-pill a-pill-private"><Lock size={11} aria-hidden="true" /> {t('inbox.private')}</span>}
        <span className={`a-pill ${prayed ? 'a-pill-live' : 'a-pill-draft'}`}>{t(prayed ? 'inbox.prayed' : 'inbox.pending')}</span>
      </div>
      <div className="a-inbox-body">
        <p className="a-inbox-text">{String(r.request ?? '')}</p>
        <div className="a-row-actions">
          <button type="button" className="a-btn" onClick={onToggle}>{t(prayed ? 'inbox.markPending' : 'inbox.markPrayed')}</button>
          <button type="button" className="a-btn a-btn-danger" onClick={onRemove}>{t('ui.remove')}</button>
        </div>
      </div>
    </div>
  )
}

function InboxBody({ loading, failed, empty, emptyText, errorText, children }: {
  loading: boolean; failed: boolean; empty: boolean; emptyText: string; errorText: string; children: ReactNode
}) {
  if (loading) {
    return <div className="a-list">{[0, 1, 2].map((i) => <div key={i} className="a-row a-skeleton" />)}</div>
  }
  if (failed) {
    return <p className="a-state" role="alert">{errorText}</p>
  }
  if (empty) {
    return <p className="a-state">{emptyText}</p>
  }
  return <div className="a-inbox">{children}</div>
}
