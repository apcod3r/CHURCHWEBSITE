import ContentSection from '../../../components/admin/ui/ContentSection'
import type { SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import { l } from '../../../utils/lang'

const config: SectionConfig = {
  resource: 'branches',
  ns: 'branches',
  visibleField: 'is_active',
  pairs: [
    { name: 'location', labelKey: 'branches.fields.location', kind: 'line', required: true },
    { name: 'service_time', labelKey: 'branches.fields.service_time', kind: 'line', required: true },
  ],
  fields: [
    { name: 'name', labelKey: 'branches.fields.name', kind: 'text' },
    { name: 'leader', labelKey: 'branches.fields.leader', kind: 'text' },
    { name: 'address', labelKey: 'branches.fields.address', kind: 'text', optional: true },
    { name: 'phone', labelKey: 'branches.fields.phone', kind: 'text', optional: true },
    { name: 'email', labelKey: 'branches.fields.email', kind: 'email', optional: true },
    { name: 'map_url', labelKey: 'branches.fields.map_url', kind: 'text', optional: true },
    { name: 'image', labelKey: 'branches.fields.image', kind: 'image', optional: true },
  ],
  defaults: { name: '', leader: '', address: '', phone: '', email: '', map_url: '', image: '', is_active: false },
  required: ['name', 'leader'],
  titleOf: (x) => String(x.name ?? ''),
  imageOf: (x) => (x.image as string) || undefined,
  sort: (a, b) => String(a.name ?? '').localeCompare(String(b.name ?? '')),
  metaOf: (x, _t, lang) => [l(x, 'location', lang), String(x.leader ?? '')].filter(Boolean).join(' · '),
}

/** Admin, Branches (the province's churches). */
export default function BranchesAdmin() {
  return <ContentSection config={config} />
}
