import { useTranslation } from 'react-i18next'
import type { useBilingualForm } from '../../../hooks/useBilingualForm'
import { LANG_NAME, otherLang } from '../../../lib/bilingual'
import type { PairSpec } from '../../../lib/bilingual'

type Form = ReturnType<typeof useBilingualForm>

/**
 * "Who can see this?" plus "Save draft" and "Publish now". Publishing waits until both
 * languages are filled and checked, and says in words what is still missing.
 */
export default function PublishBar({ form, pairs, visibleField, onSave, saving }: {
  form: Form; pairs: PairSpec[]; visibleField: 'published' | 'is_active'
  onSave(visible: boolean): Promise<void>; saving: boolean
}) {
  const { t } = useTranslation('admin')
  const state = form.publishState
  const visible = !!form.values[visibleField]
  const labels = state.missing.map((name) => t(pairs.find((p) => p.name === name)?.labelKey ?? name))
  const reason = state.reason === 'missing'
    ? t('ui.needBoth', { fields: labels.join(', ') })
    : state.reason === 'unchecked' ? t('ui.needCheck', { lang: LANG_NAME[otherLang(form.writeLang)] }) : null

  return (
    <section className="a-card a-publish">
      <fieldset>
        <legend className="a-card-title">{t('ui.whoCanSee')}</legend>
        <label className="a-radio">
          <input type="radio" name="visibility" checked={!visible} onChange={() => form.set(visibleField, false)} />
          <span>{t('ui.onlyStaff')}</span>
        </label>
        <label className="a-radio">
          <input type="radio" name="visibility" checked={visible} onChange={() => form.set(visibleField, true)} />
          <span>{t('ui.everyone')}</span>
        </label>
      </fieldset>
      {reason && <p className="a-help a-reason">{reason}</p>}
      <div className="a-publish-actions">
        <button type="button" className="a-btn" disabled={saving} onClick={() => void onSave(false)}>
          {saving ? t('ui.saving') : t('ui.saveDraft')}
        </button>
        <button type="button" className="a-btn a-btn-primary" disabled={saving || !state.ok} onClick={() => void onSave(true)}>
          {t('ui.publishNow')}
        </button>
      </div>
    </section>
  )
}
