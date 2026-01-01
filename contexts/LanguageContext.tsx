import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation keys - basic structure
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.campaigns': 'Campaigns',
    'nav.blog': 'Blog',
    'nav.browseStories': 'Browse Stories',
    'nav.howItWorks': 'How it works',
    'nav.startStory': 'Start a story',
    // Admin
    'admin.overview': 'Overview',
    'admin.campaigns': 'Campaigns',
    'admin.categories': 'Categories',
    'admin.donors': 'Donors',
    'admin.reports': 'Reports',
    'admin.blog': 'Blog',
    'admin.settings': 'Settings',
    'admin.signOut': 'Sign out',
    // Common
    'common.search': 'Search',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.create': 'Create',
    'common.update': 'Update',
    'common.loading': 'Loading...',
  },
  ar: {
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.campaigns': 'الحملات',
    'nav.blog': 'المدونة',
    'nav.browseStories': 'تصفح القصص',
    'nav.howItWorks': 'كيف يعمل',
    'nav.startStory': 'ابدأ قصة',
    // Admin
    'admin.overview': 'نظرة عامة',
    'admin.campaigns': 'الحملات',
    'admin.categories': 'الفئات',
    'admin.donors': 'المتبرعون',
    'admin.reports': 'التقارير',
    'admin.blog': 'المدونة',
    'admin.settings': 'الإعدادات',
    'admin.signOut': 'تسجيل الخروج',
    // Common
    'common.search': 'بحث',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.view': 'عرض',
    'common.create': 'إنشاء',
    'common.update': 'تحديث',
    'common.loading': 'جاري التحميل...',
  },
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'ar')) {
      setLanguageState(savedLanguage);
      document.documentElement.dir = savedLanguage === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = savedLanguage;
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

