import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ListPage from '../../../components/admin/ui/ListPage'
import ItemRow from '../../../components/admin/ui/ItemRow'
import { useListControls } from '../../../components/admin/ui/useListControls'
import { useAdminList } from '../../../hooks/useAdmin'
import { l } from '../../../utils/lang'

type News = { id: number; [key: string]: unknown }

/** Admin, News: the list. Adding and changing happen on a full page (NewsForm). */
export default function NewsAdmin() {
  const { t, i18n } = useTranslation('admin')
  const lang = i18n.language
  const navigate = useNavigate()
  const { data, isLoading, error } = useAdminList<News>('news')
  const titleOf = (n: News) => l(n, 'title', lang)
  const list = useListControls('news', data ?? [], { visibleField: 'published', titleOf, confirmKey: 'news' })

  return (
    <>
      <ListPage titleKey="news.title" helpKey="news.help" addLabelKey="news.add" onAdd={() => navigate('/admin/news/new')}
        tabs={list.tabs} tab={list.tab} onTab={list.setTab} search={list.search} onSearch={list.setSearch}
        isLoading={isLoading} error={error} isEmpty={list.shown.length === 0}>
        {list.shown.map((n) => (
          <ItemRow key={n.id} image={(n.image as string) || undefined} title={titleOf(n)}
            meta={[t(`categories.news.${n.category as string}`, { defaultValue: String(n.category ?? '') }), n.author, n.published_at]
              .filter(Boolean).join(' · ')}
            status={n.published ? 'live' : 'draft'} extra={n.featured ? 'featured' : undefined}
            onEdit={() => navigate(`/admin/news/${n.id}`)} onRemove={() => list.askRemove(n)} />
        ))}
      </ListPage>
      {list.dialog}
    </>
  )
}
