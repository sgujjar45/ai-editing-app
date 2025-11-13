
import React from 'react';
import { useTranslation } from '../i18n';

const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useTranslation();

  return (
    <div className="flex items-center p-0.5 bg-muted rounded-full">
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors ${
          language === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
        }`}
        aria-current={language === 'en'}
      >
        English
      </button>
      <button
        onClick={() => setLanguage('hi')}
        className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors ${
          language === 'hi' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
        }`}
        aria-current={language === 'hi'}
      >
        हिन्दी
      </button>
    </div>
  );
};

export default LanguageSelector;