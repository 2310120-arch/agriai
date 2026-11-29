import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../store/useAppStore';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  const handleToggle = (lang: 'en' | 'bn') => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center rounded-lg border border-[#D1D9CE] bg-[#F8FAF5] p-0.5 shrink-0"
    >
      <span className="sr-only">Language</span>
      <Languages className="h-3.5 w-3.5 text-[#4B5563] mx-1.5 hidden sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={() => handleToggle('en')}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          language === 'en'
            ? 'bg-[#14532D] text-white'
            : 'text-[#4B5563] hover:text-[#1F2937]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => handleToggle('bn')}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          language === 'bn'
            ? 'bg-[#14532D] text-white'
            : 'text-[#4B5563] hover:text-[#1F2937]'
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
