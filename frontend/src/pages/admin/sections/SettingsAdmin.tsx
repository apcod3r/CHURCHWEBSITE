import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Field from '../../../components/admin/ui/Field'
import { Switch, TextArea, TextInput } from '../../../components/admin/ui/inputs'
import { useSiteSettings, useUpdateSiteSettings } from '../../../hooks/useContent'
import { siteSettingsService } from '../../../services/content.service'
import { friendlyErrorKey } from '../../../lib/friendlyError'
import { videoEmbedUrl } from '../../../lib/video'

type Values = { [key: string]: string | boolean }

const TEXT_KEYS = [
  'address_sw', 'address_en', 'phone_primary', 'phone_secondary', 'email_primary', 'email_secondary',
  'whatsapp_number', 'office_hours_sw', 'office_hours_en', 'map_embed_url',
  'facebook_url', 'youtube_url', 'instagram_url',
  'live_tv_url', 'radio_stream_url', 'schedule_sw', 'schedule_en', 'members_count',
]
const PAIR_KEYS = ['address', 'office_hours', 'schedule']

function toForm(data: Record<string, unknown> | undefined): Values {
  const v: Values = { theme: data?.theme === 'light' ? 'light' : 'dark' }
  for (const k of TEXT_KEYS) v[k] = (data?.[k] as string) ?? ''
  return v
}

/** Which plain sentence to show next to a field the server refused. */
function errorKind(field: string): string {
  if (field === 'map_embed_url') return 'map'
  if (field === 'whatsapp_number') return 'whatsapp'
  if (PAIR_KEYS.some((p) => field.startsWith(p))) return 'pair'
  return 'url'
}

/**
 * Admin, Settings: Live TV & Radio first (its switch saves at once), then contacts, office
 * hours, social pages, map, the website look and the members figure. One "Save changes".
 * With section="live" (the sidebar's Live TV & Radio) the Live card is highlighted.
 */
export default function SettingsAdmin({ section }: { section?: 'live' }) {
  const { data, isLoading, isError } = useSiteSettings()
  return <SettingsState data={data as Record<string, unknown> | undefined} isLoading={isLoading} isError={isError} section={section} />
}

function SettingsState({ data, isLoading, isError, section }: {
  data?: Record<string, unknown>; isLoading: boolean; isError: boolean; section?: 'live'
}) {
  const { t } = useTranslation('admin')
  if (isError) {
    return <p className="a-state" role="alert">{t('settings.loadError')}</p>
  }
  if (isLoading || !data) {
    return <div className="a-page"><div className="a-card a-skeleton" /></div>
  }
  return <SettingsForm data={data} section={section} />
}

function SettingsForm({ data, section }: { data: Record<string, unknown>; section?: 'live' }) {
  const { t } = useTranslation('admin')
  const save = useUpdateSiteSettings()
  const [form, setForm] = useState<Values>(toForm(data))
  const [isLive, setIsLive] = useState(!!data.is_live)
  const [liveNote, setLiveNote] = useState(null as string | null)
  const [fieldError, setFieldError] = useState('')
  const [notice, setNotice] = useState(null as { ok: boolean; text: string } | null)
  const liveRef = useRef(null as HTMLElement | null)

  useEffect(() => {
    if (section === 'live') liveRef.current?.scrollIntoView?.({ block: 'start' })
  }, [section])

  const set = (k: string) => (v: string) => { setForm((p) => ({ ...p, [k]: v })); setFieldError(''); setNotice(null) }
  const val = (k: string) => String(form[k] ?? '')
  const err = (k: string) => (fieldError === k ? t(`settings.errors.${errorKind(k)}`) : null)

  async function toggleLive(on: boolean) {
    setIsLive(on)
    try {
      await siteSettingsService.update({ is_live: on })
      setLiveNote(t(on ? 'settings.liveOn' : 'settings.liveOff'))
    } catch (e) {
      setIsLive(!on)
      setLiveNote(t(friendlyErrorKey(e)))
    }
  }

  async function handleSave() {
    setFieldError('')
    try {
      await save.mutateAsync({ ...form })
      setNotice({ ok: true, text: t('settings.saved') })
    } catch (e) {
      const res = (e as { response?: { status?: number; data?: { detail?: { field?: string } } } })?.response
      const field = res?.status === 422 ? res.data?.detail?.field : undefined
      if (field) setFieldError(field)
      setNotice(field ? null : { ok: false, text: t(friendlyErrorKey(e)) })
    }
  }

  const embed = val('live_tv_url').trim() ? videoEmbedUrl(val('live_tv_url')) : null
  function text(k: string, labelKey: string, placeholderKey?: string, area?: boolean) {
    return <TextField k={k} label={t(labelKey)} value={val(k)} onChange={set(k)} error={err(k)} area={area}
      placeholder={placeholderKey ? t(placeholderKey) : undefined} />
  }
  function pair(name: string, labelKey: string, placeholderKey: string) {
    return (
      <div className="a-two">
        {text(`${name}_sw`, labelKey, placeholderKey, true)}
        {text(`${name}_en`, labelKey.replace(/Sw$/, 'En'), placeholderKey, true)}
      </div>
    )
  }

  return (
    <div className="a-page a-settings">
      <h1 className="a-title">{t('settings.title')}</h1>
      <p className="a-subtitle">{t('settings.intro')}</p>

      <Card id="settings-live" title={t('settings.liveCard')} focus={section === 'live'} cardRef={liveRef}>
        <Switch id="s-is-live" checked={isLive} onChange={toggleLive} label={t('settings.isLive')} />
        {liveNote && <p className="a-ok" role="status">{liveNote}</p>}
        {text('live_tv_url', 'settings.liveTv', 'settings.liveTvPlaceholder')}
        {embed && <iframe className="a-video" src={embed} title={t('settings.liveTv')} loading="lazy" allowFullScreen />}
        {text('radio_stream_url', 'settings.radio', 'settings.radioPlaceholder')}
        {pair('schedule', 'settings.scheduleSw', 'settings.schedulePlaceholder')}
      </Card>

      <Card title={t('settings.contacts')}>
        {pair('address', 'settings.addressSw', 'settings.addressPlaceholder')}
        <div className="a-two">
          {text('phone_primary', 'settings.phonePrimary')}
          {text('phone_secondary', 'settings.phoneSecondary')}
          {text('email_primary', 'settings.emailPrimary')}
          {text('email_secondary', 'settings.emailSecondary')}
        </div>
        {text('whatsapp_number', 'settings.whatsapp', 'settings.whatsappPlaceholder')}
      </Card>

      <Card title={t('settings.hoursCard')}>{pair('office_hours', 'settings.hoursSw', 'settings.hoursPlaceholder')}</Card>

      <Card title={t('settings.social')}>
        {text('facebook_url', 'settings.facebook', 'settings.facebookPlaceholder')}
        {text('youtube_url', 'settings.youtube', 'settings.youtubePlaceholder')}
        {text('instagram_url', 'settings.instagram', 'settings.instagramPlaceholder')}
      </Card>

      <Card title={t('settings.mapCard')}>
        <p className="a-help">{t('settings.mapHelp')}</p>
        {text('map_embed_url', 'settings.map', 'settings.mapPlaceholder')}
      </Card>

      <Card title={t('settings.look')}>
        <p className="a-help">{t('settings.lookIntro')}</p>
        <div role="radiogroup" aria-label={t('settings.look')} className="a-two">
          {(['dark', 'light'] as const).map((value) => (
            <label key={value} className={`a-look a-look-${value}${form.theme === value ? ' on' : ''}`}>
              <input type="radio" name="site-theme" value={value} checked={form.theme === value}
                onChange={() => setForm((p) => ({ ...p, theme: value }))} />
              <span>{t(value === 'dark' ? 'settings.lookDark' : 'settings.lookLight')}</span>
            </label>
          ))}
        </div>
      </Card>

      <Card title={t('settings.numbers')}>{text('members_count', 'settings.members', 'settings.membersPlaceholder')}</Card>

      <div className="a-settings-save">
        {notice && <p className={notice.ok ? 'a-ok' : 'a-error'} role="status">{notice.text}</p>}
        <button type="button" onClick={handleSave} disabled={save.isPending} className="a-btn a-btn-primary a-btn-big">
          {t('settings.saveChanges')}
        </button>
      </div>
    </div>
  )
}

function Card({ id, title, focus, cardRef, children }: {
  id?: string; title: string; focus?: boolean; cardRef?: React.Ref<HTMLElement>; children: ReactNode
}) {
  return (
    <section id={id} ref={cardRef} className={`a-card a-section${focus ? ' a-card-focus' : ''}`}>
      <h2 className="a-card-title">{title}</h2>
      {children}
    </section>
  )
}

function TextField({ k, label, value, onChange, error, area, placeholder }: {
  k: string; label: string; value: string; onChange: (v: string) => void; error: string | null; area?: boolean; placeholder?: string
}) {
  return (
    <Field id={`s-${k}`} label={label} error={error}>
      {area
        ? <TextArea id={`s-${k}`} value={value} onChange={onChange} rows={2} placeholder={placeholder} />
        : <TextInput id={`s-${k}`} value={value} onChange={onChange} placeholder={placeholder} />}
    </Field>
  )
}
