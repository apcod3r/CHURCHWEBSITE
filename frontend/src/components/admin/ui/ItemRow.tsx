import { useTranslation } from 'react-i18next'
import StatusPill from './StatusPill'
import type { StatusPillProps } from './StatusPill'

/** One item in a list: picture, title, details, where it stands, and Edit / Remove in words. */
export default function ItemRow({ image, title, meta, status, extra, onEdit, onRemove }: {
  image?: string; title: string; meta?: string; status: StatusPillProps['status']; extra?: StatusPillProps['status']
  onEdit(): void; onRemove(): void
}) {
  const { t } = useTranslation('admin')
  return (
    <div className="a-row">
      {image ? <img src={image} alt="" className="a-thumb" /> : <div className="a-thumb a-thumb-empty" aria-hidden="true" />}
      <div className="a-row-main">
        <div className="a-row-title">{title}</div>
        {meta && <div className="a-row-meta">{meta}</div>}
      </div>
      <div className="a-row-pills">
        {extra && <StatusPill status={extra} />}
        <StatusPill status={status} />
      </div>
      <div className="a-row-actions">
        <button type="button" className="a-btn" onClick={onEdit}>{t('ui.edit')}</button>
        <button type="button" className="a-btn a-btn-danger" onClick={onRemove}>{t('ui.remove')}</button>
      </div>
    </div>
  )
}
