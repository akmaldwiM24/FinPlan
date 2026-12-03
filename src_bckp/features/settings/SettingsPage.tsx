
import { useTranslation } from 'react-i18next'
import { Settings } from 'lucide-react'
import { motion } from 'motion/react'

import LanguageSwitcher from '../../components/ui/LanguageSwitcher'

export default function SettingsPage() {
  const { t } = useTranslation()

  return (
    <div className="space-y-8">

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-linear-to-br from-navy to-secondary p-7 text-white md:p-9"
      >
        <Settings size={32} className="text-sky" />

        <h1 className="mt-4 text-3xl font-extrabold">
          {t('settings.title')}
        </h1>

        <p className="mt-3 text-sm text-light-blue">
          {t('settings.description')}
        </p>
      </motion.section>

      {/* Language Settings */}
      <LanguageSwitcher />

    </div>
  )
}
