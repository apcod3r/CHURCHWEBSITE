import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/** A full-page form: breadcrumb back to the list, title, help line, and its content. */
export function FormPage({ backTo, backLabel, title, help, children, side }: {
  backTo: string; backLabel: string; title: string; help?: string; children: ReactNode; side?: ReactNode
}) {
  return (
    <div className="a-page">
      <nav className="a-crumb"><Link to={backTo}>{backLabel}</Link> <span aria-hidden="true">›</span> <span>{title}</span></nav>
      <h1 className="a-title">{title}</h1>
      {help && <p className="a-subtitle">{help}</p>}
      <div className={side ? 'a-form-grid' : ''}>
        <div className="a-form-main">{children}</div>
        {side && <aside className="a-form-side">{side}</aside>}
      </div>
    </div>
  )
}

/** A numbered part of a form ("1. Title"). */
export function FormSection({ n, titleKey, optional, children }: { n: number; titleKey: string; optional?: boolean; children: ReactNode }) {
  const { t } = useTranslation('admin')
  return (
    <section className="a-card a-section">
      <h2 className="a-card-title">{n}. {t(titleKey)}{optional && <span className="a-optional"> ({t('ui.optional')})</span>}</h2>
      {children}
    </section>
  )
}
