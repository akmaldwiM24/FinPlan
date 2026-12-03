import { Languages, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const languages = [{ code: 'id', name: 'Bahasa Indonesia' }, { code: 'en', name: 'English' }] as const

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const currentLanguage = i18n.resolvedLanguage ?? i18n.language
  return (
    <section className="rounded-2xl border border-ice bg-surface p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ice text-secondary"><Languages size={24} /></div>
        <div><h2 className="text-lg font-bold text-navy">{t('Application Language')}</h2><p className="mt-1 text-xs text-muted">{t('Choose your preferred language.')}</p></div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {languages.map((language) => (
          <button key={language.code} type="button" aria-pressed={currentLanguage === language.code} onClick={() => { void i18n.changeLanguage(language.code) }} className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${currentLanguage === language.code ? 'border-accent bg-ice' : 'border-ice bg-background hover:border-accent'}`}>
            <span className="rounded-lg bg-ice px-2 py-1 text-xs font-bold text-secondary">{language.code.toUpperCase()}</span>
            <span className="flex-1 text-sm font-semibold text-navy">{language.name}</span>
            {currentLanguage === language.code && <Check size={19} className="text-secondary" />}
          </button>
        ))}
      </div>
    </section>
  )
}
