import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQueries } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'
import type { AdminResource } from '../../services/admin.service'
import { useUnreadCounts } from '../../hooks/useAdmin'
import { l } from '../../utils/lang'

const TILES = [
  { key: 'news', to: '/admin/news/new' },
  { key: 'event', to: '/admin/events' },
  { key: 'front', to: '/admin/front-page' },
  { key: 'live', to: '/admin/live' },
]
const DRAFT_KINDS: AdminResource[] = ['news', 'events', 'sermons']

type Row = { id: number; published?: boolean; updated_at?: string; [key: string]: unknown }

function fetchRows(r: AdminResource) {
  return adminService.list(r) as Promise<Row[]>
}

function dataOf(q: { data?: Row[] }): Row[] {
  return q.data ?? []
}

function byNewest(a: Row, b: Row) {
  return String(b.updated_at ?? '').localeCompare(String(a.updated_at ?? ''))
}

/** The five most recently changed unpublished items across news, events and sermons. */
function newestDrafts(lists: Row[][]) {
  const all = lists.flatMap((rows, i) => rows.filter((x) => !x.published).map((x) => ({ ...x, kind: DRAFT_KINDS[i] })))
  return all.sort(byNewest).slice(0, 5)
}

function openLink(kind: AdminResource, id: number) {
  return kind === 'news' ? `/admin/news/${id}` : `/admin/${kind}`
}

/** Admin home: big shortcuts, what is waiting in the inbox, and drafts not yet published. */
export default function Dashboard() {
  const { t, i18n } = useTranslation('admin')
  const counts = useUnreadCounts()
  const lists = useQueries({
    queries: DRAFT_KINDS.map((r) => ({ queryKey: ['admin', r], queryFn: () => fetchRows(r) })),
  })
  const drafts = newestDrafts(lists.map(dataOf))

  return (
    <div className="a-page">
      <h1 className="a-title">{t('home.title')}</h1>
      <p className="a-subtitle">{t('home.help')}</p>
      <div className="a-tiles">
        {TILES.map((tile) => (
          <Link key={tile.key} to={tile.to} className="a-tile">
            <span className="a-tile-title">{t(`home.tiles.${tile.key}`)}</span>
            <span className="a-tile-help">{t(`home.tileHelp.${tile.key}`)}</span>
          </Link>
        ))}
      </div>
      <div className="a-home-grid">
        <section className="a-card">
          <h2 className="a-card-title">{t('home.inbox')}</h2>
          <p><Link to="/admin/messages">{t('home.messages', { n: counts.messages })}</Link></p>
          <p><Link to="/admin/prayers">{t('home.prayers', { n: counts.prayers })}</Link></p>
        </section>
        <section className="a-card">
          <h2 className="a-card-title">{t('home.drafts')}</h2>
          {drafts.length === 0 ? <p className="a-help">{t('home.noDrafts')}</p> : (
            <ul className="a-draft-list">
              {drafts.map((d) => (
                <li key={`${d.kind}-${d.id}`}>
                  <span className="a-draft-kind">{t(`home.kinds.${d.kind}`)}</span>
                  <span className="a-draft-title">{l(d, 'title', i18n.language)}</span>
                  <Link to={openLink(d.kind, d.id)} className="a-btn a-btn-small">{t('home.open')}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
