import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

/** A label, the input, an optional help line and an error under it. */
export default function Field({ id, label, help, error, optional, children }: {
  id: string; label: string; help?: string; error?: string | null; optional?: boolean; children: ReactNode
}) {
  const { t } = useTranslation('admin')
  return (
    <div className="a-field">
      <label htmlFor={id} className="a-label">
        {label}{optional && <span className="a-optional"> ({t('ui.optional')})</span>}
      </label>
      {help && <p className="a-help">{help}</p>}
      {children}
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  )
}
