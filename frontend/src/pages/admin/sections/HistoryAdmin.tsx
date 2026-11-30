import ContentSection from '../../../components/admin/ui/ContentSection'
import type { SectionConfig } from '../../../components/admin/ui/contentSectionTypes'

const KINDS = ['founding', 'growth', 'leadership', 'achievement']

const config: SectionConfig = {
  resource: 'history',
  ns: 'history_sec',
  visibleField: 'published',
  pairs: [
    { name: 'title', labelKey: 'history_sec.fields.title', kind: 'line', required: true },
    { name: 'description', labelKey: 'history_sec.fields.description', kind: 'rich', required: true },
  ],
  fields: [
    { name: 'year', labelKey: 'history_sec.fields.year', kind: 'number' },
    { name: 'kind', labelKey: 'history_sec.fields.kind', kind: 'select',
      options: KINDS.map((k) => ({ value: k, labelKey: `history.kinds.${k}` })) },
    { name: 'image', labelKey: 'history_sec.fields.image', kind: 'image', optional: true },
    { name: 'sort_order', labelKey: 'history_sec.fields.sort_order', kind: 'number' },
  ],
  defaults: { year: '', kind: 'growth', image: '', sort_order: 0, published: false },
  required: ['year'],
  sort: (a, b) => Number(a.year) - Number(b.year) || a.id - b.id,
  imageOf: (x) => (x.image as string) || undefined,
  metaOf: (x, t) => [String(x.year ?? ''), t(`history.kinds.${x.kind as string}`, { defaultValue: '' })].filter(Boolean).join(' · '),
  toBody: (v) => ({ ...v, year: Number(v.year), sort_order: Number(v.sort_order) || 0, image: v.image || null }),
}

/** Admin, History: the timeline on the public History page. */
export default function HistoryAdmin() {
  return <ContentSection config={config} />
}
