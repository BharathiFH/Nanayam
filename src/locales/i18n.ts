
import i18next from 'i18next';
import {initReactI18next} from 'react-i18next';
import en from './en.json';
import ta from './ta.json';
import hi from './hi.json';

export const languageResources = {
  en: {translation: en},
  ta: {translation: ta},
  hi: {translation: hi},
};

i18next.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  lng: 'en',
  fallbackLng: 'en',
  resources: languageResources,
});

export default i18next;
