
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

// Initialize i18next and export the promise
export const i18nInit = i18next.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: languageResources,
});

export default i18next;
