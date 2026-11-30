import ContentSection from '../../../components/admin/ui/ContentSection'
import type { SectionConfig } from '../../../components/admin/ui/contentSectionTypes'

const CATEGORIES = ['kanisa', 'vijana', 'wanawake', 'watoto', 'jamii']

const config: SectionConfig = {
  resource: 'programs',
  ns: 'programs',
  visibleField: 'published',
  pairs: [
    { name: 'title', labelKey: 'programs.fields.title', kind: 'line', required: true },
    { name: 'description', labelKey: 'programs.fields.description', kind: 'rich', required: true },
    { name: 'schedule', labelKey: 'programs.fields.schedule', kind: 'line', required: true },
  ],
  fields: [
    { name: 'leader', labelKey: 'programs.fields.leader', kind: 'text' },
    { name: 'category', labelKey: 'programs.fields.category', kind: 'select',
      options: CATEGORIES.map((c) => ({ value: c, labelKey: `categories.programs.${c}` })) },
    { name: 'image', labelKey: 'programs.fields.image', kind: 'image', optional: true },
    { name: 'featured', labelKey: 'programs.fields.featured', kind: 'switch' },
  ],
  defaults: { leader: '', category: CATEGORIES[0], image: '', featured: false, published: false },
  featuredField: 'featured',
  imageOf: (p) => (p.image as string) || undefined,
  metaOf: (p, t) => [t(`categories.programs.${p.category as string}`, { defaultValue: String(p.category ?? '') }), String(p.leader ?? '')]
    .filter(Boolean).join(' · '),
  toBody: (v) => ({ ...v, image: v.image || null }),
}

/** Admin, Programmes and Projects. */
export default function ProgramsAdmin() {
  return <ContentSection config={config} />
}
