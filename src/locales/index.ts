import { initReactI18next } from 'react-i18next'
import i18n from 'i18next'
import en from './en.json'
import zh from './zh.json'

const resources = {
  en: { translation: en },
  zh: { translation: zh },
}

i18n.use(initReactI18next).init({
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  lng: 'zh', // 默认中文
  resources,
})

export const locales = {
  en,
  zh,
}

export type Locale = keyof typeof locales

// 导出默认语言
export const defaultLocale: Locale = 'zh'

export default i18n
