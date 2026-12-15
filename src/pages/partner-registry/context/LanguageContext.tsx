import React, { createContext, useContext, ReactNode } from 'react';
import { 
  SupportedLanguage, 
  LanguageInfo, 
  SUPPORTED_LANGUAGES, 
  TRANSLATIONS 
} from '../data/translations';
import { useLanguage as useGlobalLanguage } from '../../homepage/context/LanguageContext';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  languages: LanguageInfo[];
  currentLanguage: LanguageInfo;
  t: (key: string, variables?: Record<string, string | number>, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { language: globalLang, setLanguage: setGlobalLang } = useGlobalLanguage();
  const language: SupportedLanguage = globalLang;

  const setLanguage = (lang: SupportedLanguage) => {
    setGlobalLang(lang);
  };

  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  const t = (key: string, variables?: Record<string, string | number>, fallback?: string): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS['en'];
    let text = dict[key] || TRANSLATIONS['en'][key] || fallback || key;

    if (variables) {
      Object.entries(variables).forEach(([k, val]) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(val));
      });
    }

    return text;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        languages: SUPPORTED_LANGUAGES,
        currentLanguage,
        t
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
