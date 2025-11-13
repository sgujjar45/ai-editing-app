
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

// Define types
type Language = 'en' | 'hi';
type Translations = Record<string, any>; 

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, options?: { [key: string]: string | number }) => string;
}

// Create context
const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Provider component
export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  // State to hold loaded translations
  const [translations, setTranslations] = useState<Record<Language, Translations> | null>(null);

  // Effect to load translations on mount
  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        // Use fetch with correct relative paths from the root
        const enResponse = await fetch('./i18n/locales/en.json');
        const hiResponse = await fetch('./i18n/locales/hi.json');
        
        if (!enResponse.ok || !hiResponse.ok) {
            throw new Error('Failed to load translation files');
        }

        const enData = await enResponse.json();
        const hiData = await hiResponse.json();
        
        setTranslations({ en: enData, hi: hiData });
      } catch (error) {
        console.error("Error fetching translations:", error);
      }
    };
    fetchTranslations();
  }, []); // Run only once on mount

  // Effect to handle language preference from localStorage
  useEffect(() => {
    const savedLang = localStorage.getItem('app-language') as Language;
    if (savedLang && ['en', 'hi'].includes(savedLang)) {
      setLanguage(savedLang);
    }
    document.documentElement.lang = language;
  }, [language]); // Depends on language state

  // Function to set language
  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('app-language', lang);
  };

  // Translation function
  const t = useCallback((key: string, options?: { [key: string]: string | number }) => {
    // If translations are not loaded yet, return the key as a fallback
    if (!translations) {
        return key;
    }
    
    const keys = key.split('.');
    let result: any = translations[language];

    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }
    }

    if (typeof result === 'string' && options) {
      return Object.entries(options).reduce((acc, [optKey, optValue]) => {
        return acc.replace(`{{${optKey}}}`, String(optValue));
      }, result);
    }

    return result;
  }, [language, translations]); // Depends on language and loaded translations

  // Render nothing while translations are loading to prevent UI flicker
  if (!translations) {
    return null;
  }

  // Create provider value
  const value = { language, setLanguage: handleSetLanguage, t };
  
  // Render provider with children
  return React.createElement(
    I18nContext.Provider,
    { value },
    children
  );
};

// Hook to use translation
export const useTranslation = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};
