import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import bn from './bn.json';

function getSavedLang(): 'en' | 'bn' {
  try {
    const saved = localStorage.getItem('agripredict_lang_v1');
    if (saved === 'bn' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    bn: { translation: bn },
  },
  lng: getSavedLang(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
