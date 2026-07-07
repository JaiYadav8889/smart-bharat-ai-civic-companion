import React, { createContext, useContext, useState } from 'react';

export const LANGUAGES = [
  'English',
  'हिंदी (Hindi)',
  'ਪੰਜਾਬੀ (Punjabi)',
  'मराठी (Marathi)',
  'தமிழ் (Tamil)',
  'বাংলা (Bengali)',
] as const;

export type Language = (typeof LANGUAGES)[number];

const LANG_CODE_MAP: Record<Language, string> = {
  'English': 'English',
  'हिंदी (Hindi)': 'Hindi',
  'ਪੰਜਾਬੀ (Punjabi)': 'Punjabi',
  'मराठी (Marathi)': 'Marathi',
  'தமிழ் (Tamil)': 'Tamil',
  'বাংলা (Bengali)': 'Bengali',
};

/** Returns the English code sent to the AI ("Hindi", "Tamil", etc.) */
export function getLangCode(lang: Language): string {
  return LANG_CODE_MAP[lang] ?? 'English';
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  langCode: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'English',
  setLanguage: () => {},
  langCode: 'English',
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem('sb-language') as Language | null;
      return stored && LANGUAGES.includes(stored) ? stored : 'English';
    } catch {
      return 'English';
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try { localStorage.setItem('sb-language', lang); } catch {}
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, langCode: getLangCode(language) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
