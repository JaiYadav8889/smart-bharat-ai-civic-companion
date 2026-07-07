import React, { createContext, useContext, useState } from 'react';

/**
 * Supported display languages (shown in the UI language picker).
 * Arranged alphabetically by English name.
 */
export const LANGUAGES = [
  'বাংলা (Bengali)',
  'English',
  'ગુજરાતી (Gujarati)',
  'हिंदी (Hindi)',
  'ಕನ್ನಡ (Kannada)',
  'മലയാളം (Malayalam)',
  'मराठी (Marathi)',
  'ଓଡ଼ିଆ (Odia)',
  'ਪੰਜਾਬੀ (Punjabi)',
  'தமிழ் (Tamil)',
  'తెలుగు (Telugu)',
  'اردو (Urdu)',
] as const;

export type Language = (typeof LANGUAGES)[number];

/**
 * Maps display label → English code sent to the Gemini API.
 * JSON keys remain English; only content/values are translated.
 */
const LANG_CODE_MAP: Record<Language, string> = {
  'বাংলা (Bengali)': 'Bengali',
  'English': 'English',
  'ગુજરાતી (Gujarati)': 'Gujarati',
  'हिंदी (Hindi)': 'Hindi',
  'ಕನ್ನಡ (Kannada)': 'Kannada',
  'മലയാളം (Malayalam)': 'Malayalam',
  'मराठी (Marathi)': 'Marathi',
  'ଓଡ଼ିଆ (Odia)': 'Odia',
  'ਪੰਜਾਬੀ (Punjabi)': 'Punjabi',
  'தமிழ் (Tamil)': 'Tamil',
  'తెలుగు (Telugu)': 'Telugu',
  'اردو (Urdu)': 'Urdu',
};

/** Returns the English code sent to AI ("Hindi", "Tamil", etc.) */
export function getLangCode(lang: Language): string {
  return LANG_CODE_MAP[lang] ?? 'English';
}

/** Short English label for compact display (e.g. in Navbar trigger). */
export function getLangShortLabel(lang: Language): string {
  if (lang === 'English') return 'English';
  const match = lang.match(/\((\w+)\)/);
  return match ? match[1] : lang;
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
      return stored && (LANGUAGES as readonly string[]).includes(stored)
        ? stored
        : 'English';
    } catch {
      return 'English';
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('sb-language', lang);
    } catch {
      // localStorage may be unavailable in some environments
    }
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, langCode: getLangCode(language) }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
