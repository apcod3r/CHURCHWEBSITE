import { useTranslation } from 'react-i18next'

export type StatusPillProps = { status: 'live' | 'draft' | 'hidden' | 'featured' }

const STYLE: Record<StatusPillProps['status'], { bg: string; fg: string }> = {
  live: { bg: 'var(--c-success-soft)', fg: 'var(--c-success)' },
  draft: { bg: 'var(--c-warning-soft)', fg: 'var(--c-warning)' },
  hidden: { bg: 'var(--c-panel2)', fg: 'var(--c-muted)' },
  featured: { bg: 'var(--c-accent-soft)', fg: 'var(--c-accent)' },
}

/** Where an item stands, in words. */
export default function StatusPill({ status }: StatusPillProps) {
  const { t } = useTranslation('admin')
  const s = STYLE[status]
  return (
    <span className="a-pill" style={{ background: s.bg, color: s.fg }}>{t(`ui.status.${status}`)}</span>
  )
}
