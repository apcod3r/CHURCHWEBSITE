import { useId, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { mediaService } from '../../../services/content.service'
import { friendlyErrorKey } from '../../../lib/friendlyError'

/** Pick a photo by dragging it in or clicking; shows it with "Change photo" and "Remove photo". */
export default function ImagePicker({ value, onChange, label }: { value: string; onChange: (url: string) => void; label: string }) {
  const { t } = useTranslation('admin')
  const id = useId()
  const fileRef = useRef(null as HTMLInputElement | null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null as string | null)

  async function upload(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError(t('ui.image.notImage'))
    setError(null)
    setBusy(true)
    try {
      const res = await mediaService.upload(file)
      onChange(res.url)
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    } finally {
      setBusy(false)
    }
  }

  const onPick = (e: ChangeEvent<HTMLInputElement>) => { void upload(e.target.files?.[0]); e.target.value = '' }
  const onDrop = (e: DragEvent) => { e.preventDefault(); void upload(e.dataTransfer.files?.[0]) }

  return (
    <div className="a-field">
      <label htmlFor={id} className="a-label">{label}</label>
      <input id={id} ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="a-hidden" onChange={onPick} />
      {value ? (
        <div className="a-image">
          <img src={value} alt={label} />
          <div className="a-image-actions">
            <button type="button" className="a-btn" onClick={() => fileRef.current?.click()} disabled={busy}>{t('ui.image.change')}</button>
            <button type="button" className="a-btn a-btn-danger" onClick={() => onChange('')}>{t('ui.image.remove')}</button>
          </div>
        </div>
      ) : (
        <button type="button" className="a-drop" onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()} onDrop={onDrop} disabled={busy}>
          {busy ? t('ui.image.uploading') : t('ui.image.choose')}
        </button>
      )}
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  )
}
