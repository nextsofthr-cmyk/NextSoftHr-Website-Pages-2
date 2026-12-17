import React, { createContext, useContext, ReactNode } from 'react';
import { Language, Translations, LANGUAGES, TRANSLATIONS, LanguageInfo } from '../data/translations';
import { useLanguage as useGlobalLanguage } from '../../homepage/context/LanguageContext';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  currentLanguageInfo: LanguageInfo;
  availableLanguages: typeof LANGUAGES;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const { language: globalLang, setLanguage: setGlobalLang } = useGlobalLanguage();
  const language: Language = globalLang;

  const setLanguage = (lang: Language) => {
    setGlobalLang(lang);
  };

  const value: LanguageContextType = {
    language,
    setLanguage,
    t: TRANSLATIONS[language] || TRANSLATIONS.en,
    currentLanguageInfo: LANGUAGES[language] || LANGUAGES.en,
    availableLanguages: LANGUAGES,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
