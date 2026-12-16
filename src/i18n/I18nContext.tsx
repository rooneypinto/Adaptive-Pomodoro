import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  detectInitialLocale,
  TRANSLATIONS,
  type Locale,
  type TranslationDictionary,
} from './translations';

const LOCALE_STORAGE_KEY = 'pomodoro_adaptativo_locale_v1';

interface I18nContextValue {
  locale: Locale;
  t: TranslationDictionary;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function loadStoredLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
    if (saved && saved in TRANSLATIONS) return saved;
  } catch {
    // ignore
  }
  return detectInitialLocale();
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => loadStoredLocale());

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <I18nContext.Provider
      value={{
        locale,
        t: TRANSLATIONS[locale],
        setLocale,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      locale: 'pt',
      t: TRANSLATIONS.pt,
      setLocale: () => {},
    };
  }
  return ctx;
}
