import React, { useState } from 'react';
import { Globe, Check } from 'lucide-react';
import { useLanguage, Language } from '../../contexts/LanguageContext';

const LanguageSelector: React.FC<{ variant?: 'header' | 'sidebar' }> = ({ variant = 'header' }) => {
  const { language, setLanguage } = useLanguage();
  const [showMenu, setShowMenu] = useState(false);

  const languages: { code: Language; name: string; nativeName: string }[] = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  ];

  if (variant === 'sidebar') {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-black/60 hover:text-black hover:bg-black/5 transition-all"
        >
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5" />
            <span className="text-sm font-medium">{languages.find(l => l.code === language)?.nativeName}</span>
          </div>
        </button>
        {showMenu && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
            <div className="absolute bottom-full left-0 mb-2 w-full bg-white rounded-xl shadow-lg border border-black/10 py-2 z-20">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-black/5 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{lang.nativeName}</span>
                    <span className="text-xs text-black/40">({lang.name})</span>
                  </div>
                  {language === lang.code && <Check className="h-4 w-4 text-[#004685]" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-4 py-2 rounded-full border border-black/10 hover:bg-black/5 transition-all"
      >
        <Globe className="h-4 w-4 text-black/60" />
        <span className="text-xs font-semibold uppercase tracking-wider text-black/60">
          {language.toUpperCase()}
        </span>
      </button>
      {showMenu && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-black/10 py-2 min-w-[180px] z-20">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-black/5 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{lang.nativeName}</span>
                  <span className="text-xs text-black/40">({lang.name})</span>
                </div>
                {language === lang.code && <Check className="h-4 w-4 text-[#004685]" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LanguageSelector;

