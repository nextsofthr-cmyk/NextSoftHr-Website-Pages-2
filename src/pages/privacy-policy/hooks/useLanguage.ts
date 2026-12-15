import { Language, translations, LANGUAGE_OPTIONS } from '../translations';
import { useLanguage as useGlobalLanguage } from '../../homepage/context/LanguageContext';

export const useLanguage = () => {
  const { language: globalLang, setLanguage: setGlobalLang } = useGlobalLanguage();
  const language: Language = globalLang in translations ? (globalLang as Language) : 'en';

  const setLanguage = (lang: Language) => {
    setGlobalLang(lang);
  };

  const t = translations[language] || translations.en;

  return {
    language,
    setLanguage,
    t,
    options: LANGUAGE_OPTIONS,
  };
};
