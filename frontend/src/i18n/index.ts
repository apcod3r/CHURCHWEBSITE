import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import swCommon from './locales/sw/common.json'
import swPages from './locales/sw/pages.json'
import enCommon from './locales/en/common.json'
import enPages from './locales/en/pages.json'
import swAdmin from './locales/sw/admin.json'
import enAdmin from './locales/en/admin.json'

export const LANGUAGES = {
  sw: { label: 'Kiswahili', flag: '🇹🇿' },
  en: { label: 'English', flag: '🇬🇧' },
} as const

export type Language = keyof typeof LANGUAGES

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      sw: { common: swCommon, pages: swPages, admin: swAdmin },
      en: { common: enCommon, pages: enPages, admin: enAdmin },
    },
    defaultNS: 'common',
    fallbackLng: 'sw',
    supportedLngs: ['sw', 'en'],
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'kanisa-lang',
    },
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
