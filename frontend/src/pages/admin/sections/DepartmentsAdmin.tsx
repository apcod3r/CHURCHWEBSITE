import { useTranslation } from 'react-i18next'
import ContentSection from '../../../components/admin/ui/ContentSection'
import type { Form, SectionConfig } from '../../../components/admin/ui/contentSectionTypes'
import Field from '../../../components/admin/ui/Field'

// The icons the public Departments page (Idara) can draw.
const ICONS = ['Users', 'Heart', 'Star', 'Music', 'Shield', 'Globe']

function ColourField({ form }: { form: Form }) {
  const { t } = useTranslation('admin')
  return (
    <Field id="dept-color" label={t('departments_sec.fields.color')}>
      <input id="dept-color" type="color" className="a-color" value={String(form.values.color || '#7c3aed')}
        onChange={(e) => form.set('color', e.target.value)} />
    </Field>
  )
}

const config: SectionConfig = {
  resource: 'departments',
  ns: 'departments_sec',
  visibleField: 'is_active',
  pairs: [
    { name: 'name', labelKey: 'departments_sec.fields.name', kind: 'line', required: true },
    { name: 'description', labelKey: 'departments_sec.fields.description', kind: 'rich', required: true },
  ],
  fields: [
    { name: 'leader', labelKey: 'departments_sec.fields.leader', kind: 'text' },
    { name: 'contact_email', labelKey: 'departments_sec.fields.contact_email', kind: 'email', optional: true },
    { name: 'icon', labelKey: 'departments_sec.fields.icon', kind: 'select',
      options: ICONS.map((i) => ({ value: i, labelKey: `departments.icons.${i}` })) },
    { name: 'color', kind: 'custom', render: (form) => <ColourField form={form} /> },
    { name: 'image', labelKey: 'departments_sec.fields.image', kind: 'image', optional: true },
    { name: 'leader_image', labelKey: 'departments_sec.fields.leader_image', kind: 'image', optional: true },
  ],
  defaults: { leader: '', contact_email: '', icon: 'Users', color: '#7c3aed', image: '', leader_image: '', is_active: false },
  required: ['leader'],
  imageOf: (x) => (x.image as string) || undefined,
  metaOf: (x) => String(x.leader ?? ''),
}

/** Admin, Departments (shown on the public Idara page). */
export default function DepartmentsAdmin() {
  return <ContentSection config={config} />
}
