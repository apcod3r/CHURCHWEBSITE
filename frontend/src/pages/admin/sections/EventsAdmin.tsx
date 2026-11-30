import ContentSection from '../../../components/admin/ui/ContentSection'
import type { Item, SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import { l } from '../../../utils/lang'

const CATEGORIES = ['ibada', 'programu', 'maalum', 'mkutano']

function isPast(item: Item) {
  return typeof item.date === 'string' && item.date < new Date().toISOString().slice(0, 10)
}

const config: SectionConfig = {
  resource: 'events',
  ns: 'events',
  visibleField: 'published',
  pairs: [
    { name: 'title', labelKey: 'events.fields.title', kind: 'line', required: true },
    { name: 'description', labelKey: 'events.fields.description', kind: 'rich', required: true },
    { name: 'location', labelKey: 'events.fields.location', kind: 'line', required: true },
  ],
  fields: [
    { name: 'date', labelKey: 'events.fields.date', kind: 'date' },
    { name: 'time', labelKey: 'events.fields.time', kind: 'time' },
    { name: 'category', labelKey: 'events.fields.category', kind: 'select',
      options: CATEGORIES.map((c) => ({ value: c, labelKey: `categories.events.${c}` })) },
    { name: 'image', labelKey: 'events.fields.image', kind: 'image', optional: true },
    { name: 'featured', labelKey: 'events.fields.featured', kind: 'switch' },
  ],
  defaults: { date: new Date().toISOString().slice(0, 10), time: '10:00', category: CATEGORIES[0], image: '', featured: false, published: false },
  required: ['date'],
  featuredField: 'featured',
  imageOf: (e) => (e.image as string) || undefined,
  sort: (a, b) => String(b.date).localeCompare(String(a.date)),
  metaOf: (e, t, lang) => [String(e.date ?? ''), String(e.time ?? ''), l(e, 'location', lang), isPast(e) ? t('events.past') : '']
    .filter(Boolean).join(' · '),
  toBody: (v) => ({ ...v, image: v.image || null }),
}

/** Admin, Events. */
export default function EventsAdmin() {
  return <ContentSection config={config} />
}
