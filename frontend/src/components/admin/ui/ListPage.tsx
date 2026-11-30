import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { friendlyErrorKey } from '../../../lib/friendlyError'

type TabKey = 'all' | 'live' | 'draft'

/** A section's list screen: title, help line, Add button, status tabs, search, and states. */
export default function ListPage({ titleKey, helpKey, addLabelKey, onAdd, tabs, tab, onTab, search, onSearch,
  isLoading, error, isEmpty, emptyKey, children }: {
  titleKey: string; helpKey: string; addLabelKey: string; onAdd: () => void
  tabs?: { key: TabKey; count: number }[]; tab?: TabKey; onTab?: (t: TabKey) => void
  search: string; onSearch: (v: string) => void
  isLoading: boolean; error: unknown; isEmpty: boolean; emptyKey?: string; children: ReactNode
}) {
  const { t } = useTranslation('admin')
  return (
    <div className="a-page">
      <div className="a-page-head">
        <div>
          <h1 className="a-title">{t(titleKey)}</h1>
          <p className="a-subtitle">{t(helpKey)}</p>
        </div>
        <button type="button" className="a-btn a-btn-primary a-btn-big" onClick={onAdd}>+ {t(addLabelKey)}</button>
      </div>
      <div className="a-toolbar">
        {tabs && (
          <div role="tablist" className="a-tabs">
            {tabs.map((x) => (
              <button key={x.key} role="tab" type="button" aria-selected={tab === x.key}
                className={tab === x.key ? 'on' : ''} onClick={() => onTab?.(x.key)}>
                {t(`ui.tabs.${x.key}`)} ({x.count})
              </button>
            ))}
          </div>
        )}
        <input type="search" className="a-input a-search" value={search} onChange={(e) => onSearch(e.target.value)}
          placeholder={t('ui.searchPlaceholder')} aria-label={t('common.search')} />
      </div>
      <ListBody isLoading={isLoading} error={error} isEmpty={isEmpty} emptyKey={emptyKey}>{children}</ListBody>
    </div>
  )
}

function ListBody({ isLoading, error, isEmpty, emptyKey, children }: {
  isLoading: boolean; error: unknown; isEmpty: boolean; emptyKey?: string; children: ReactNode
}) {
  const { t } = useTranslation('admin')
  if (isLoading) {
    return <div className="a-list">{[0, 1, 2].map((i) => <div key={i} className="a-row a-skeleton" />)}</div>
  }
  if (error) {
    const key = friendlyErrorKey(error)
    return <p className="a-state" role="alert">{t(key === 'errors.generic' ? 'ui.loadError' : key)}</p>
  }
  if (isEmpty) {
    return <p className="a-state">{t(emptyKey ?? 'ui.empty')}</p>
  }
  return <div className="a-list">{children}</div>
}
