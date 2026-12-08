import { useTranslation } from 'react-i18next'
import PageIntro from '../../components/ui/PageIntro'
import LanguageSwitcher from '../../components/ui/LanguageSwitcher'

export default function SettingsPage() {
  const { t } = useTranslation()
  return (
    <div className="space-y-8">
      <PageIntro title={t('Settings')} description={t('Choose the language used in FinPlan.')} />
      <LanguageSwitcher />
    </div>
  )
}
