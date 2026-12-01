import { createContext, useContext, useState, type ReactNode } from 'react';
import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';

export type Language = 'en' | 'hi';
type Dictionary = typeof en;

const DICTS: Record<Language, Dictionary> = { en, hi };

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Dictionary;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('itinero.lang');
    return saved === 'hi' ? 'hi' : 'en';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    localStorage.setItem('itinero.lang', next);
    document.documentElement.lang = next;
  };

  const toggleLang = () => setLang(lang === 'en' ? 'hi' : 'en');

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t: DICTS[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
