import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode, LanguageConfig } from '../types';
import { translations, LANGUAGES, TranslationDictionary } from '../i18n/translations';
import { useSafeLanguage } from '../../homepage/context/LanguageContext';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  currentLanguageConfig: LanguageConfig;
  allLanguages: Record<LanguageCode, LanguageConfig>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const isSupportedLang = (value: string | null | undefined): value is LanguageCode =>
  value === 'en' || value === 'fr' || value === 'pt' || value === 'es';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const globalLang = useSafeLanguage();

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window !== 'undefined') {
      const globalSaved = localStorage.getItem('nextsofthr-language');
      if (isSupportedLang(globalSaved)) return globalSaved;
      const saved = localStorage.getItem('nextsofthr-lang');
      if (isSupportedLang(saved)) return saved;
      const browserLang = navigator.language?.slice(0, 2).toLowerCase();
      if (isSupportedLang(browserLang)) return browserLang;
    }
    if (isSupportedLang(globalLang?.language)) {
      return globalLang.language;
    }
    return 'en';
  });

  useEffect(() => {
    if (isSupportedLang(globalLang?.language)) {
      setLanguageState(globalLang.language);
    }
  }, [globalLang?.language]);

  useEffect(() => {
    const handleCustom = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (isSupportedLang(customEvent.detail)) {
        setLanguageState(customEvent.detail);
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if ((e.key === 'nextsofthr-language' || e.key === 'nextsofthr-lang') && isSupportedLang(e.newValue)) {
        setLanguageState(e.newValue);
      }
    };
    window.addEventListener('nextsoft-language-change', handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('nextsoft-language-change', handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('nextsofthr-lang', lang);
      localStorage.setItem('nextsofthr-language', lang);
      document.documentElement.lang = lang;
    }
    if (globalLang?.setLanguage) {
      globalLang.setLanguage(lang as any);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    t: translations[language] as TranslationDictionary,
    currentLanguageConfig: LANGUAGES[language],
    allLanguages: LANGUAGES,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
