
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import id from './locales/id.json'

const STORAGE_KEY = 'finplan-language'

function getSavedLanguage(): 'id' | 'en' {
    try {
        const savedLanguage =
            localStorage.getItem(STORAGE_KEY)

        return savedLanguage === 'en' ? 'en' : 'id'
    } catch {
        return 'id'
    }
}

i18n.on('languageChanged', (language) => {
    document.documentElement.lang = language

    try {
        localStorage.setItem(STORAGE_KEY, language)
    } catch {
        // Language still works for the current session.
    }
})

void i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: {
                translation: en,
            },
            id: {
                translation: id,
            },
        },

        lng: getSavedLanguage(),

        fallbackLng: 'en',

        supportedLngs: ['id', 'en'],

        interpolation: {
            escapeValue: false,
        },

        react: {
            useSuspense: false,
        },
    })

export default i18n
