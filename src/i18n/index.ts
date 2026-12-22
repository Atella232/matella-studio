import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import es from './locales/es.json'
import eu from './locales/eu.json'
import en from './locales/en.json'
import ar from './locales/ar.json'
import { languageInAddress, withoutLanguage } from './language'

export const SOURCE_LANGUAGE = 'eu'

// A shared link can bring its language (?lang=es). It is kept like one chosen by hand and leaves the address, so a
// reload does not undo a later change
const linked = languageInAddress(window.location.search)
if (linked) window.history.replaceState(window.history.state, '', withoutLanguage(window.location))

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            es: { translation: es },
            eu: { translation: eu },
            en: { translation: en },
            ar: { translation: ar },
        },
        lng: linked,
        fallbackLng: SOURCE_LANGUAGE,
        interpolation: {
            escapeValue: false,
        },
        detection: {
            order: ['localStorage'],
            caches: ['localStorage'],
        },
    })

export default i18n
