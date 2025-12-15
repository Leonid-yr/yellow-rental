'use client';

import { createContext, useContext } from 'react';
import { useRouter } from 'next/router';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const router = useRouter();
  const { locale, locales, defaultLocale } = router;
  
  // Используем locale из Next.js router
  const language = locale || defaultLocale || 'ru';

  const changeLanguage = (newLanguage) => {
    if (newLanguage === 'en' || newLanguage === 'ru') {
      // Переключаем язык через роутер Next.js
      const { pathname, asPath, query } = router;
      router.push({ pathname, query }, asPath, { locale: newLanguage });
    }
  };

  const value = {
    language,
    changeLanguage,
    locale,
    locales,
    defaultLocale,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
