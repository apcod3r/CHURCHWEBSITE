import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ListPage from './ListPage'
import ItemRow from './ItemRow'
import FormModal from './FormModal'
import FormLoading from './FormLoading'
import BilingualEditor from './BilingualEditor'
import PublishBar from './PublishBar'
import ImagePicker from './ImagePicker'
import Field from './Field'
import { DateInput, Select, Switch, TextInput, TimeInput } from './inputs'
import { useListControls } from './useListControls'
import { useAdminList, useSaveItem } from '../../../hooks/useAdmin'
import { useBilingualForm } from '../../../hooks/useBilingualForm'
import type { FieldSpec, Form, Item, SectionConfig } from './contentSectionTypes'
import { friendlyErrorKey } from '../../../lib/friendlyError'
import { withoutRecordInfo } from '../../../lib/records'
import { l } from '../../../utils/lang'

function defaultTitle(item: Item, lang: string) {
  return l(item, 'title', lang) || l(item, 'name', lang) || String(item.name ?? '')
}

/**
 * One admin section built from a description: the list (tabs, search, Edit/Remove with
 * Undo) and a form in a dialog (one-language writing, other fields, Who can see this?).
 */
export default function ContentSection({ config }: { config: SectionConfig }) {
  const { t, i18n } = useTranslation('admin')
  const lang = i18n.language
  const { data, isLoading, error } = useAdminList<Item>(config.resource)
  const [editing, setEditing] = useState(null as Item | 'new' | null)
  const titleOf = (it: Item) => (config.titleOf ?? defaultTitle)(it, lang)
  const items = config.sort ? [...(data ?? [])].sort(config.sort) : data ?? []
  const list = useListControls(config.resource, items, { visibleField: config.visibleField, titleOf, confirmKey: config.ns })

  return (
    <>
      <ListPage titleKey={`${config.ns}.title`} helpKey={`${config.ns}.help`} addLabelKey={`${config.ns}.add`}
        onAdd={() => setEditing('new')} tabs={list.tabs} tab={list.tab} onTab={list.setTab}
        search={list.search} onSearch={list.setSearch} isLoading={isLoading} error={error} isEmpty={list.shown.length === 0}>
        {list.shown.map((it) => (
          <ItemRow key={it.id} image={config.imageOf?.(it)} title={titleOf(it)} meta={config.metaOf?.(it, t, lang)}
            status={it[config.visibleField] ? 'live' : 'draft'}
            extra={config.featuredField && it[config.featuredField] ? 'featured' : undefined}
            onEdit={() => setEditing(it)} onRemove={() => list.askRemove(it)} />
        ))}
      </ListPage>
      {list.dialog}
      {editing && (
        <FormModal open title={editing === 'new' ? t(`${config.ns}.newTitle`) : t(`${config.ns}.editTitle`)}
          onClose={() => setEditing(null)}>
          {editing === 'new' || editing ? (
            <SectionForm config={config} item={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />
          ) : <FormLoading />}
        </FormModal>
      )}
    </>
  )
}

function SectionForm({ config, item, onDone }: { config: SectionConfig; item?: Item; onDone: () => void }) {
  const { t } = useTranslation('admin')
  const save = useSaveItem(config.resource)
  const start = { ...config.defaults, ...Object.fromEntries(Object.entries(item ?? {}).map(([k, v]) => [k, v ?? ''])) }
  const form = useBilingualForm(start, config.pairs)
  const [error, setError] = useState(null as string | null)
  const v = form.values
  const str = (k: string) => String(v[k] ?? '')

  async function onSave(visible: boolean) {
    setError(null)
    const missing = (config.required ?? []).filter((k) => !str(k).trim())
    if (missing.length) {
      setError(t('ui.needFields', { fields: missing.map((k) => t(`${config.ns}.fields.${k}`)).join(', ') }))
      return
    }
    const values = withoutRecordInfo({ ...v, [config.visibleField]: visible })
    const body = config.toBody ? config.toBody(values) : values
    try {
      await save.mutateAsync({ id: item?.id ?? null, body })
      onDone()
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    }
  }

  return (
    <div className="a-section-form">
      <BilingualEditor form={form} pairs={config.pairs} />
      <section className="a-card a-section">
        {config.fields.map((f) => <FieldInput key={f.name} field={f} form={form} ns={config.ns} />)}
      </section>
      <PublishBar form={form} pairs={config.pairs} visibleField={config.visibleField} onSave={onSave} saving={save.isPending} />
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  )
}

function FieldInput({ field, form, ns }: { field: FieldSpec; form: Form; ns: string }) {
  const { t } = useTranslation('admin')
  if (field.kind === 'custom') { return <>{field.render(form)}</> }
  const id = `f-${ns}-${field.name}`
  const label = t(field.labelKey)
  const value = String(form.values[field.name] ?? '')
  const set = (x: unknown) => form.set(field.name, x)
  if (field.kind === 'switch') { return <Switch id={id} checked={!!form.values[field.name]} onChange={set} label={label} /> }
  if (field.kind === 'image') { return <ImagePicker value={value} onChange={set} label={label} /> }
  if (field.kind === 'select') {
    return (
      <Field id={id} label={label}>
        <Select id={id} value={value} onChange={set} options={field.options.map((o) => ({ value: o.value, label: t(o.labelKey) }))} />
      </Field>
    )
  }
  const Input = field.kind === 'date' ? DateInput : field.kind === 'time' ? TimeInput : TextInput
  const extra = field.kind === 'email' || field.kind === 'number' ? { type: field.kind } : {}
  return (
    <Field id={id} label={label} optional={field.optional} help={field.helpKey ? t(field.helpKey) : undefined}>
      <Input id={id} value={value} onChange={set} {...extra} />
    </Field>
  )
}
