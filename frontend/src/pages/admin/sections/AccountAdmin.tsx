import { useTranslation } from 'react-i18next'
import ChangePasswordForm from '../../../components/admin/ChangePasswordForm'

/** Admin, My account: change your own password (the same form as in the profile menu). */
export default function AccountAdmin() {
  const { t } = useTranslation('admin')
  return (
    <div className="a-page a-narrow">
      <h1 className="a-title">{t('account.title')}</h1>
      <p className="a-subtitle">{t('account.intro')}</p>
      <section className="a-card a-section">
        <ChangePasswordForm />
      </section>
    </div>
  )
}
