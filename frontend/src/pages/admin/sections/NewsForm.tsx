import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FormPage, FormSection } from '../../../components/admin/ui/FormPage'
import BilingualEditor from '../../../components/admin/ui/BilingualEditor'
import PublishBar from '../../../components/admin/ui/PublishBar'
import ImagePicker from '../../../components/admin/ui/ImagePicker'
import Field from '../../../components/admin/ui/Field'
import { DateInput, Select, Switch, TextInput } from '../../../components/admin/ui/inputs'
import { useAdminItem, useSaveItem } from '../../../hooks/useAdmin'
import { useBilingualForm } from '../../../hooks/useBilingualForm'
import type { PairSpec } from '../../../lib/bilingual'
import { friendlyErrorKey } from '../../../lib/friendlyError'
import { useAuth } from '../../../contexts/AuthContext'
import { withoutRecordInfo } from '../../../lib/records'
import FormLoading from '../../../components/admin/ui/FormLoading'

const NEWS_PAIRS: PairSpec[] = [
  { name: 'title', labelKey: 'news.fields.title', kind: 'line', required: true },
  { name: 'excerpt', labelKey: 'news.fields.excerpt', kind: 'text', required: true },
  { name: 'content', labelKey: 'news.fields.content', kind: 'rich', required: true },
]
const CATEGORIES = ['matukio', 'matangazo', 'miradi', 'vijana', 'jamii', 'teknolojia']

function today() {
  return new Date().toISOString().slice(0, 10)
}

function initialValues(item: Record<string, unknown> | undefined, author: string) {
  return {
    title_sw: '', title_en: '', excerpt_sw: '', excerpt_en: '', content_sw: '', content_en: '',
    image: '', category: CATEGORIES[0], author, published_at: today(), featured: false, published: false,
    ...Object.fromEntries(Object.entries(item ?? {}).map(([k, v]) => [k, v ?? ''])),
  } as Record<string, unknown>
}

/** Admin, News: add or change one article on a full page (mockup 3). */
export default function NewsForm() {
  const { id } = useParams()
  const numericId = id ? Number(id) : null
  const { data, isLoading } = useAdminItem('news', numericId)
  const waiting = numericId !== null && (isLoading || !data)
  return waiting ? <FormLoading /> : <NewsFormBody key={numericId ?? 'new'} id={numericId} item={data} />
}

function NewsFormBody({ id, item }: { id: number | null; item?: Record<string, unknown> }) {
  const { t } = useTranslation('admin')
  const navigate = useNavigate()
  const save = useSaveItem('news')
  const { user } = useAuth()
  const form = useBilingualForm(initialValues(item, user?.name ?? ''), NEWS_PAIRS)
  const [error, setError] = useState(null as string | null)
  const v = form.values
  const str = (k: string) => String(v[k] ?? '')

  async function onSave(visible: boolean) {
    setError(null)
    const body = { ...withoutRecordInfo(v), published: visible, image: str('image') || null, published_at: str('published_at') || null }
    try {
      await save.mutateAsync({ id, body })
      navigate('/admin/news')
    } catch (err) {
      setError(t(friendlyErrorKey(err)))
    }
  }

  return (
    <FormPage backTo="/admin/news" backLabel={t('news.title')} title={id ? t('news.editTitle') : t('news.newTitle')}
      help={t('news.formHelp')}
      side={<>
        <PublishBar form={form} pairs={NEWS_PAIRS} visibleField="published" onSave={onSave} saving={save.isPending} />
        {error && <p className="a-error a-card" role="alert">{error}</p>}
      </>}>
      <BilingualEditor form={form} pairs={NEWS_PAIRS} />
      <FormSection n={2} titleKey="news.fields.image" optional>
        <ImagePicker value={str('image')} onChange={(u) => form.set('image', u)} label={t('news.fields.image')} />
      </FormSection>
      <FormSection n={3} titleKey="news.fields.details">
        <Field id="news-category" label={t('news.fields.category')}>
          <Select id="news-category" value={str('category')} onChange={(x) => form.set('category', x)}
            options={CATEGORIES.map((c) => ({ value: c, label: t(`categories.news.${c}`) }))} />
        </Field>
        <Field id="news-author" label={t('news.fields.author')}>
          <TextInput id="news-author" value={str('author')} onChange={(x) => form.set('author', x)} />
        </Field>
        <Field id="news-date" label={t('news.fields.date')}>
          <DateInput id="news-date" value={str('published_at')} onChange={(x) => form.set('published_at', x)} />
        </Field>
        <Switch id="news-featured" checked={!!v.featured} onChange={(b) => form.set('featured', b)} label={t('news.fields.featured')} />
      </FormSection>
    </FormPage>
  )
}
