import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Mail, HeartHandshake, Phone, Trash2, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  useContactMessages, usePrayerRequests, useUpdateMessage, useDeleteMessage,
  useUpdatePrayer, useDeletePrayer,
} from '../../../hooks/useContent'

type Row = { [key: string]: unknown; id: number }

function countUnread(rows: Row[]): number {
  return rows.filter(isUnread).length
}
function isUnread(m: Row): boolean {
  return !m.is_read
}
function countWaiting(rows: Row[]): number {
  return rows.filter(isWaiting).length
}
function isWaiting(p: Row): boolean {
  return p.status !== 'prayed'
}

function when(value: unknown): string {
  return typeof value === 'string' ? new Date(value).toLocaleString('sw-KE', { dateStyle: 'medium', timeStyle: 'short' }) : ''
}

/** Admin: messages from the contact form and prayer requests. */
export default function InboxAdmin({ initialTab = 'messages' }: { initialTab?: 'messages' | 'prayers' }) {
  // Swahili-only like the rest of the admin until it gets its own language switch.
  const { i18n } = useTranslation()
  const t = i18n.getFixedT('sw', 'admin', 'inbox')
  const [tab, setTab] = useState(initialTab)

  const messagesQuery = useContactMessages()
  const prayersQuery = usePrayerRequests()
  const messages = ((messagesQuery.data as Row[] | undefined) ?? [])
  const prayers = ((prayersQuery.data as Row[] | undefined) ?? [])
  const unread = countUnread(messages)
  const waiting = countWaiting(prayers)

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>{t('title')}</h1>

      <div className="flex gap-2">
        <TabButton active={tab === 'messages'} onClick={() => setTab('messages')}
          icon={<Mail size={16} />} label={t('messagesTab')} count={unread} />
        <TabButton active={tab === 'prayers'} onClick={() => setTab('prayers')}
          icon={<HeartHandshake size={16} />} label={t('prayersTab')} count={waiting} />
      </div>

      <TabBody tab={tab} messagesQuery={messagesQuery} prayersQuery={prayersQuery}
        messages={messages} prayers={prayers} t={t} />
    </div>
  )
}

type T = (key: string) => string
type Q = { isLoading: boolean; isError: boolean }

/** The open tab's list, or its loading placeholder or error message. */
function TabBody({ tab, messagesQuery, prayersQuery, messages, prayers, t }: {
  tab: 'messages' | 'prayers'; messagesQuery: Q; prayersQuery: Q; messages: Row[]; prayers: Row[]; t: T
}) {
  const q = tab === 'messages' ? messagesQuery : prayersQuery
  if (q.isLoading) {
    return <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="card-base h-16 animate-pulse" />)}</div>
  }
  if (q.isError) {
    return <Empty text={tab === 'messages' ? t('loadErrorMessages') : t('loadErrorPrayers')} />
  }
  if (tab === 'messages') {
    return <Messages rows={messages} t={t} />
  }
  return <Prayers rows={prayers} t={t} />
}

function TabButton({ active, onClick, icon, label, count }: {
  active: boolean; onClick: () => void; icon: React.ReactNode; label: string; count: number
}) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all"
      style={active
        ? { backgroundColor: 'var(--color-accent-700)', color: 'white' }
        : { backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--color-muted)' }}>
      {icon}
      <span>{label}</span>
      {count > 0 && (
        <span className="text-xs px-1.5 rounded-full" style={{ backgroundColor: 'var(--color-crimson-600)', color: 'white' }}>
          {count}
        </span>
      )}
    </button>
  )
}

function Messages({ rows, t }: { rows: Row[]; t: T }) {
  const [openId, setOpenId] = useState(null as number | null)
  const update = useUpdateMessage()
  const del = useDeleteMessage()

  if (rows.length === 0) return <Empty text={t('noMessages')} />

  function open(m: Row) {
    setOpenId(openId === m.id ? null : m.id)
    if (!m.is_read) update.mutate({ id: m.id, is_read: true })
  }

  async function remove(id: number) {
    if (!confirm(t('confirmDelete'))) return
    try { await del.mutateAsync(id); toast.success(t('deleted')) } catch { toast.error(t('error')) }
  }

  return (
    <div className="space-y-3">
      {rows.map((m) => (
        <div key={m.id} className="card-base overflow-hidden">
          <button onClick={() => open(m)} className="w-full text-left p-4 flex items-center gap-3 cursor-pointer">
            {!m.is_read && <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: 'var(--color-accent-400)' }} />}
            <div className="flex-1 min-w-0">
              <div className={`truncate ${m.is_read ? 'text-white/80' : 'text-white font-semibold'}`}>{m.subject as string}</div>
              <div className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>{m.name as string} · {when(m.created_at)}</div>
            </div>
            {!m.is_read && <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(124,58,237,0.2)', color: 'var(--color-accent-400)' }}>{t('unread')}</span>}
          </button>
          {openId === m.id && (
            <div className="px-4 pb-4 space-y-3 border-t border-white/[0.06] pt-3">
              <p className="text-sm whitespace-pre-line leading-relaxed text-white/90">{m.message as string}</p>
              <div className="text-xs space-y-1" style={{ color: 'var(--color-muted)' }}>
                <div>{t('from')}: {m.name as string} · {m.email as string}</div>
                {!!m.phone && <div className="flex items-center gap-1"><Phone size={11} /> {m.phone as string}</div>}
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`mailto:${m.email as string}?subject=${encodeURIComponent('Re: ' + (m.subject as string))}`}
                  className="btn-primary text-xs px-3 py-2">{t('reply')}</a>
                <button onClick={() => update.mutate({ id: m.id, is_read: false })} className="btn-ghost text-xs px-3 py-2">{t('markUnread')}</button>
                <button onClick={() => remove(m.id)} className="btn-ghost text-xs px-3 py-2 flex items-center gap-1"
                  style={{ color: 'var(--color-crimson-400)' }}><Trash2 size={12} /> {t('delete')}</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function Prayers({ rows, t }: { rows: Row[]; t: T }) {
  const update = useUpdatePrayer()
  const del = useDeletePrayer()

  if (rows.length === 0) return <Empty text={t('noPrayers')} />

  async function remove(id: number) {
    if (!confirm(t('confirmDeletePrayer'))) return
    try { await del.mutateAsync(id); toast.success(t('deleted')) } catch { toast.error(t('error')) }
  }

  return (
    <div className="space-y-3">
      {rows.map((p) => {
        const prayed = p.status === 'prayed'
        return (
          <div key={p.id} className="card-base p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-muted)' }}>
              <span className="text-white font-medium text-sm">{p.name as string}</span>
              <span>· {when(p.created_at)}</span>
              {!!p.is_private && <span className="flex items-center gap-1"><Lock size={11} /> {t('private')}</span>}
              <span className="ml-auto px-2 py-0.5 rounded-full"
                style={prayed ? { backgroundColor: 'rgba(16,185,129,0.15)', color: '#34d399' } : { backgroundColor: 'rgba(245,158,11,0.15)', color: 'var(--color-gold-500)' }}>
                {prayed ? t('prayed') : t('pending')}
              </span>
            </div>
            <p className="text-sm whitespace-pre-line leading-relaxed text-white/90">{p.request as string}</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => update.mutate({ id: p.id, status: prayed ? 'pending' : 'prayed' })}
                className="btn-ghost text-xs px-3 py-2">{prayed ? t('markPending') : t('markPrayed')}</button>
              <button onClick={() => remove(p.id)} className="btn-ghost text-xs px-3 py-2 flex items-center gap-1"
                style={{ color: 'var(--color-crimson-400)' }}><Trash2 size={12} /> {t('delete')}</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <div className="card-base p-10 text-center" style={{ color: 'var(--color-muted)' }}>{text}</div>
}
