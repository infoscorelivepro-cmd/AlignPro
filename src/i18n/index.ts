import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en';
import it from './it';

export type Language = 'it' | 'en';
export const LANGUAGES: Language[] = ['it', 'en'];
export const LANGUAGE_NAMES: Record<Language, string> = { it: 'Italiano', en: 'English' };

/** Lingua dell'app a partire da quella del telefono: italiano se è italiano, altrimenti inglese. */
export function languageFromLocale(code: string | null | undefined): Language {
  return code?.toLowerCase().startsWith('it') ? 'it' : 'en';
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: { it: { translation: it }, en: { translation: en } },
  lng: 'it',
  fallbackLng: 'it',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
