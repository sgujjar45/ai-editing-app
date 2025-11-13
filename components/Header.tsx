
import React, { useState, useRef, useEffect } from 'react';
import { SGLogo } from './icons/SGLogo';
import LanguageSelector from './LanguageSelector';
import { useTranslation } from '../i18n';
import ThemeSwitcher from './ThemeSwitcher';
import { UserCircleIcon } from './icons/UserCircleIcon';

interface User {
  email: string;
}

interface HeaderProps {
    currentUser: User | null;
    onLoginClick: () => void;
    onSignUpClick: () => void;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLoginClick, onSignUpClick, onLogout }) => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="w-full bg-background/80 backdrop-blur-sm border-b border-border sticky top-0 z-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-1 flex items-center justify-start">
             <div className="flex items-center gap-3">
              <SGLogo className="w-12 h-12" />
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                {t('header.title')}
              </h1>
            </div>
          </div>
          <div className="flex-1 flex justify-end items-center gap-4">
            {currentUser ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1 rounded-full text-muted-foreground hover:text-accent-foreground transition-colors">
                  <UserCircleIcon className="w-8 h-8"/>
                </button>
                {isMenuOpen && (
                   <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-card border border-border rounded-lg shadow-lg z-30">
                     <div className="px-3 py-2 border-b border-border">
                        <p className="text-sm font-medium text-foreground truncate">{currentUser.email}</p>
                     </div>
                     <button onClick={onLogout} className="w-full text-left mt-1 px-3 py-2 text-sm text-red-500 rounded-md hover:bg-accent">
                      {t('header.signout')}
                     </button>
                   </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                 <button
                    onClick={onLoginClick}
                    className="px-4 py-2 text-sm font-semibold rounded-lg text-muted-foreground hover:bg-accent transition-colors"
                >
                    {t('header.login')}
                </button>
                 <button
                    onClick={onSignUpClick}
                    className="px-4 py-2 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                    {t('header.signup')}
                </button>
              </div>
            )}
            <LanguageSelector />
            <ThemeSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
