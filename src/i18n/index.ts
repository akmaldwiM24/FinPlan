import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import id from './locales/id.json'

const STORAGE_KEY = 'finplan-language'
function getSavedLanguage(): 'id' | 'en' {
  try { return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id' }
  catch { return 'id' }
}
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  try { localStorage.setItem(STORAGE_KEY, language) } catch { /* session only */ }
})
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, id: { translation: id } },
  lng: getSavedLanguage(),
  fallbackLng: 'en',
  supportedLngs: ['id', 'en'],
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})
export default i18n
