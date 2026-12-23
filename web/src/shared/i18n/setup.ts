import i18next from 'i18next'
import {initReactI18next} from 'react-i18next'
import {LANGUAGES} from '@/shared/lib/language'
import {en} from './locales/en'
import {ru} from './locales/ru'

const STORAGE_KEY = 'expim.language'

const stored = localStorage.getItem(STORAGE_KEY)

const updateDocument = () => {
  document.documentElement.lang = i18next.language
  document.title = i18next.t('documentTitle')
}

i18next.use(initReactI18next).init({
  resources: {
    en: {translation: en},
    ru: {translation: ru}
  },
  lng: LANGUAGES.find((language) => language === stored) ?? 'en',
  fallbackLng: 'en',
  supportedLngs: LANGUAGES,
  initAsync: false,
  interpolation: {
    escapeValue: false
  }
})

updateDocument()

i18next.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language)
  updateDocument()
})
