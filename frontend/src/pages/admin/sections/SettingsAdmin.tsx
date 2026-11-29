import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { FormField, TextInput, TextArea, Toggle } from '../../../components/admin/AdminModal'
import { useSiteSettings, useUpdateSiteSettings } from '../../../hooks/useContent'

type Values = { [key: string]: string | boolean }

const TEXT_KEYS = [
  'address_sw', 'address_en', 'phone_primary', 'phone_secondary', 'email_primary', 'email_secondary',
  'whatsapp_number', 'office_hours_sw', 'office_hours_en', 'map_embed_url',
  'facebook_url', 'youtube_url', 'instagram_url',
  'live_tv_url', 'radio_stream_url', 'schedule_sw', 'schedule_en', 'members_count',
]
const URL_KEYS = ['facebook_url', 'youtube_url', 'instagram_url', 'live_tv_url', 'radio_stream_url']
const PAIR_KEYS = ['address', 'office_hours', 'schedule']

function toForm(data: Record<string, unknown> | undefined): Values {
  const v: Values = { is_live: !!data?.is_live, theme: data?.theme === 'light' ? 'light' : 'dark' }
  for (const k of TEXT_KEYS) v[k] = (data?.[k] as string) ?? ''
  return v
}

/** Which kind of message to show for a field the server rejected. */
function errorKind(field: string): string {
  if (field === 'map_embed_url') return 'map'
  if (field === 'whatsapp_number') return 'whatsapp'
  if (URL_KEYS.includes(field)) return 'url'
  if (PAIR_KEYS.some((p) => field.startsWith(p))) return 'pair'
  return 'url'
}

/** Admin: contacts, social links, live TV/radio and the members figure. */
export default function SettingsAdmin() {
  // Swahili-only like the rest of the admin until it gets its own language switch.
  const { i18n } = useTranslation()
  const t = i18n.getFixedT('sw', 'admin', 'settings')

  const { data, isLoading, isError } = useSiteSettings()
  const save = useUpdateSiteSettings()
  const [form, setForm] = useState<Values>(toForm(undefined))
  const [fieldError, setFieldError] = useState('')

  useEffect(() => { if (data) setForm(toForm(data)) }, [data])

  const text = (k: string) => (v: string) => { setForm((p) => ({ ...p, [k]: v })); setFieldError('') }
  const val = (k: string) => form[k] as string

  function Error({ field }: { field: string }) {
    if (fieldError !== field) return null
    return (
      <p className="text-xs mt-1.5" style={{ color: 'var(--color-crimson-400)' }}>
        {t(`errors.${errorKind(field)}`)}
      </p>
    )
  }

  function Field({ k, label, placeholder, area }: { k: string; label: string; placeholder?: string; area?: boolean }) {
    return (
      <div>
        <FormField label={label}>
          {area
            ? <TextArea value={val(k)} onChange={text(k)} placeholder={placeholder} rows={2} />
            : <TextInput value={val(k)} onChange={text(k)} placeholder={placeholder} />}
        </FormField>
        <Error field={k} />
      </div>
    )
  }

  async function handleSave() {
    setFieldError('')
    try {
      await save.mutateAsync({ ...form })
      toast.success(t('saved'))
    } catch (err) {
      const detail = (err as { response?: { status?: number; data?: { detail?: { field?: string } } } })?.response
      const field = detail?.status === 422 ? detail.data?.detail?.field : undefined
      if (field) setFieldError(field)
      toast.error(t('error'))
    }
  }

  if (isError) {
    return <div className="card-base p-10 text-center" style={{ color: 'var(--color-muted)' }}>{t('loadError')}</div>
  }
  if (isLoading) {
    return <div className="space-y-4">{[0, 1, 2].map((i) => <div key={i} className="card-base h-40 animate-pulse" />)}</div>
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>{t('title')}</h1>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('intro')}</p>
      </div>

      <Card title={t('look')}>
        <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{t('lookIntro')}</p>
        <div role="radiogroup" aria-label={t('look')} className="grid sm:grid-cols-2 gap-3">
          {(['dark', 'light'] as const).map((value) => (
            <label key={value} className="flex items-center gap-3 p-4 rounded-xl cursor-pointer"
              style={{
                border: `2px solid ${form.theme === value ? 'var(--color-accent-500)' : 'rgba(255,255,255,0.1)'}`,
                backgroundColor: value === 'dark' ? '#0a1628' : '#f4f6fb',
                color: value === 'dark' ? 'white' : '#0a1f44',
              }}>
              <input type="radio" name="site-theme" value={value} checked={form.theme === value}
                onChange={() => setForm((p) => ({ ...p, theme: value }))} />
              <span className="font-medium">{t(value === 'dark' ? 'lookDark' : 'lookLight')}</span>
            </label>
          ))}
        </div>
      </Card>

      <Card title={t('contacts')}>
        <div className="grid sm:grid-cols-2 gap-3">
          {Field({ k: 'address_sw', label: t('addressSw'), placeholder: t('addressPlaceholder'), area: true })}
          {Field({ k: 'address_en', label: t('addressEn'), placeholder: t('addressPlaceholder'), area: true })}
          {Field({ k: 'phone_primary', label: t('phonePrimary'), placeholder: '+255 ...' })}
          {Field({ k: 'phone_secondary', label: t('phoneSecondary'), placeholder: '+255 ...' })}
          {Field({ k: 'email_primary', label: t('emailPrimary'), placeholder: 'info@...' })}
          {Field({ k: 'email_secondary', label: t('emailSecondary'), placeholder: 'info@...' })}
          {Field({ k: 'whatsapp_number', label: t('whatsapp'), placeholder: t('whatsappPlaceholder') })}
          <div />
          {Field({ k: 'office_hours_sw', label: t('hoursSw'), placeholder: t('hoursPlaceholder'), area: true })}
          {Field({ k: 'office_hours_en', label: t('hoursEn'), placeholder: t('hoursPlaceholder'), area: true })}
        </div>
        {Field({ k: 'map_embed_url', label: t('map'), placeholder: t('mapPlaceholder') })}
      </Card>

      <Card title={t('social')}>
        {Field({ k: 'facebook_url', label: t('facebook'), placeholder: t('facebookPlaceholder') })}
        {Field({ k: 'youtube_url', label: t('youtube'), placeholder: t('youtubePlaceholder') })}
        {Field({ k: 'instagram_url', label: t('instagram'), placeholder: t('instagramPlaceholder') })}
      </Card>

      <Card title={t('broadcast')}>
        {Field({ k: 'live_tv_url', label: t('liveTv'), placeholder: t('liveTvPlaceholder') })}
        <Toggle value={!!form.is_live} onChange={(v) => setForm((p) => ({ ...p, is_live: v }))} label={t('isLive')} />
        {Field({ k: 'radio_stream_url', label: t('radio'), placeholder: t('radioPlaceholder') })}
        <div className="grid sm:grid-cols-2 gap-3">
          {Field({ k: 'schedule_sw', label: t('scheduleSw'), placeholder: t('schedulePlaceholder'), area: true })}
          {Field({ k: 'schedule_en', label: t('scheduleEn'), placeholder: t('schedulePlaceholder'), area: true })}
        </div>
      </Card>

      <Card title={t('numbers')}>
        {Field({ k: 'members_count', label: t('members'), placeholder: t('membersPlaceholder') })}
      </Card>

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={save.isPending}
          className="btn-primary flex items-center gap-2 disabled:opacity-60">
          <Save size={16} />
          <span>{t('save')}</span>
        </button>
      </div>
    </div>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card-base p-6 space-y-4">
      <h2 className="text-lg font-semibold text-white" style={{ fontFamily: 'var(--font-display)' }}>{title}</h2>
      {children}
    </section>
  )
}
