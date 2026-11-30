import ContentSection from '../../../components/admin/ui/ContentSection'
import type { SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import { l } from '../../../utils/lang'

const config: SectionConfig = {
  resource: 'leaders',
  ns: 'leaders',
  visibleField: 'is_active',
  pairs: [
    { name: 'role', labelKey: 'leaders.fields.role', kind: 'line', required: true },
    { name: 'bio', labelKey: 'leaders.fields.bio', kind: 'rich', required: true },
  ],
  fields: [
    { name: 'name', labelKey: 'leaders.fields.name', kind: 'text' },
    { name: 'image', labelKey: 'leaders.fields.image', kind: 'image', optional: true },
    { name: 'email', labelKey: 'leaders.fields.email', kind: 'email', optional: true },
    { name: 'phone', labelKey: 'leaders.fields.phone', kind: 'text', optional: true },
    { name: 'sort_order', labelKey: 'leaders.fields.sort_order', kind: 'number' },
    { name: 'is_former', labelKey: 'leaders.fields.is_former', kind: 'switch' },
  ],
  defaults: { name: '', image: '', email: '', phone: '', sort_order: 0, is_former: false, is_active: false },
  required: ['name'],
  titleOf: (x) => String(x.name ?? ''),
  imageOf: (x) => (x.image as string) || undefined,
  sort: (a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) || a.id - b.id,
  metaOf: (x, t, lang) => [l(x, 'role', lang), x.is_former ? t('leaders.former') : ''].filter(Boolean).join(' · '),
  toBody: (v) => ({ ...v, sort_order: Number(v.sort_order) || 0 }),
}

/** Admin, Leaders (current ones on Leadership, former ones on History). */
export default function LeadersAdmin() {
  return <ContentSection config={config} />
}
