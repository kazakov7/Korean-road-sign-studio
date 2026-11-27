import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ko from './locales/ko.json'

const languages = ['en', 'ko']
const storageKey = 'road-sign-studio.language'

function initialLanguage() {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (languages.includes(saved)) return saved
  } catch {
    // Language selection also works when storage is unavailable.
  }
  const browserLanguage = window.navigator.language?.split('-')[0].toLowerCase()
  return languages.includes(browserLanguage) ? browserLanguage : 'en'
}

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
  document.title = i18n.t('app.title')
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('app.description'))
  try {
    window.localStorage.setItem(storageKey, language)
  } catch {
    // The current session can still switch languages.
  }
})

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ko: { translation: ko } },
  lng: initialLanguage(),
  supportedLngs: languages,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export default i18n
