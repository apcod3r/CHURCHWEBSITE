import { useTranslation } from 'react-i18next'
import type { useBilingualForm } from '../../../hooks/useBilingualForm'
import { LANG_NAME, otherLang } from '../../../lib/bilingual'
import type { Lang, PairSpec } from '../../../lib/bilingual'
import Field from './Field'
import { TextArea, TextInput } from './inputs'
import RichTextEditor from './RichTextEditor'

type Form = ReturnType<typeof useBilingualForm>

function PairInput({ form, pair, lang }: { form: Form; pair: PairSpec; lang: Lang }) {
  const { t } = useTranslation('admin')
  const key = `${pair.name}_${lang}`
  const id = `f-${key}`
  const label = `${t(pair.labelKey)} (${LANG_NAME[lang]})`
  const value = String(form.values[key] ?? '')
  const set = (v: string) => form.set(key, v)
  if (pair.kind === 'rich') {
    return (
      <div className="a-field">
        <span className="a-label" id={`${id}-label`}>{label}</span>
        <RichTextEditor value={value} onChange={set} label={label} id={id} />
      </div>
    )
  }
  return (
    <Field id={id} label={label} optional={!pair.required}>
      {pair.kind === 'text' ? <TextArea id={id} value={value} onChange={set} rows={3} /> : <TextInput id={id} value={value} onChange={set} />}
    </Field>
  )
}

/**
 * Mockup 3: staff choose the language they write in; the other language is shown beside it,
 * filled in automatically on request, and a tick confirms a person has read it.
 */
export default function BilingualEditor({ form, pairs }: { form: Form; pairs: PairSpec[] }) {
  const { t } = useTranslation('admin')
  const other = otherLang(form.writeLang)
  return (
    <div className="a-bilingual">
      <section className="a-card">
        <div className="a-writing-in">
          <span className="a-label">{t('ui.writingIn')}</span>
          <div className="a-switch" role="group">
            {(['sw', 'en'] as Lang[]).map((l) => (
              <button key={l} type="button" aria-pressed={form.writeLang === l} className={form.writeLang === l ? 'on' : ''}
                onClick={() => form.setWriteLang(l)}>{LANG_NAME[l]}</button>
            ))}
          </div>
        </div>
        {pairs.map((p) => <PairInput key={p.name} form={form} pair={p} lang={form.writeLang} />)}
      </section>

      <section className="a-card a-card-other">
        <h2 className="a-card-title">{t('ui.otherVersion', { lang: LANG_NAME[other] })}</h2>
        <p className="a-help">{t('ui.otherHelp')}</p>
        {form.translateError && <p className="a-error" role="alert">{t(form.translateError)}</p>}
        {pairs.map((p) => (
          <div key={p.name} className="a-other-pair">
            <PairInput form={form} pair={p} lang={other} />
            <button type="button" className="a-btn a-btn-small" disabled={form.translating.has(p.name)}
              onClick={() => void form.fillOther(p.name)}>
              {form.translating.has(p.name) ? t('ui.filling') : t('ui.fill')}
            </button>
          </div>
        ))}
        <label className="a-check">
          <input type="checkbox" checked={form.checked} onChange={(e) => form.setChecked(e.target.checked)} />
          <span>{t('ui.checked', { lang: LANG_NAME[other] })}</span>
        </label>
      </section>
    </div>
  )
}
