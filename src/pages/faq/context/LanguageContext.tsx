import React, { createContext, useContext } from 'react';
import {
  SupportedLanguage,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  LanguageOption,
} from '../data/translations';
import { useLanguage as useGlobalLanguage } from '../../homepage/context/LanguageContext';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, fallback?: string, params?: Record<string, string>) => string;
  currentLanguageOption: LanguageOption;
  availableLanguages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language: globalLang, setLanguage: setGlobalLang } = useGlobalLanguage();
  const language: SupportedLanguage = globalLang;

  const setLanguage = (lang: SupportedLanguage) => {
    setGlobalLang(lang);
  };

  const t = (key: string, fallback?: string, params?: Record<string, string>): string => {
    const langDict = TRANSLATIONS[language];
    let text = (langDict && langDict[key]) || (TRANSLATIONS['en'] && TRANSLATIONS['en'][key]) || fallback || key;
    if (params) {
      Object.entries(params).forEach(([pKey, pVal]) => {
        text = text.replace(new RegExp(`\\{${pKey}\\}`, 'g'), pVal);
      });
    }
    return text;
  };

  const currentLanguageOption =
    SUPPORTED_LANGUAGES.find((opt) => opt.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentLanguageOption,
        availableLanguages: SUPPORTED_LANGUAGES,
      }}
    >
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
