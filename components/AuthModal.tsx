
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n';
import { GoogleIcon } from './icons/GoogleIcon';

interface User {
  email: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  initialMode?: 'login' | 'signup';
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess, initialMode = 'login' }) => {
  const { t } = useTranslation();
  const modalRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements?.[0];
    const lastElement = focusableElements && focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement?.focus();
          e.preventDefault();
        }
      }
    };
    
    firstElement?.focus();
    window.addEventListener('keydown', handleKeyDown);
    modalRef.current?.addEventListener('keydown', handleTabKey);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        // eslint-disable-next-line react-hooks/exhaustive-deps
        modalRef.current?.removeEventListener('keydown', handleTabKey);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth success
    if (email) {
      onAuthSuccess({ email });
    }
  };


  if (!isOpen) return null;

  const isLogin = mode === 'login';

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm"
      onMouseDown={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-card text-foreground rounded-2xl p-8 w-full max-w-md border border-border"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <h2 id="auth-modal-title" className="text-3xl font-bold">{isLogin ? t('authModal.login_title') : t('authModal.signup_title')}</h2>
          <p className="mt-2 text-muted-foreground">
            {isLogin ? t('authModal.login_subtitle') : t('authModal.signup_subtitle')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="sr-only">{t('authModal.email')}</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-ring focus:outline-none transition-shadow"
              placeholder={t('authModal.email')}
            />
          </div>
          <div>
            <label htmlFor="password" className="sr-only">{t('authModal.password')}</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-input border border-border rounded-lg px-4 py-3 text-foreground focus:ring-2 focus:ring-ring focus:outline-none transition-shadow"
              placeholder={t('authModal.password')}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            {isLogin ? t('authModal.login_button') : t('authModal.signup_button')}
          </button>
        </form>

        <div className="mt-6 flex items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-4 text-xs uppercase text-muted-foreground">{t('authModal.separator')}</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        <div className="mt-6">
          <button className="w-full flex items-center justify-center gap-3 bg-secondary text-secondary-foreground font-semibold py-3 rounded-lg hover:bg-muted transition-colors">
            <GoogleIcon className="w-5 h-5" />
            <span>{t('authModal.google_button')}</span>
          </button>
        </div>

        <div className="mt-6 text-center">
          <button onClick={() => setMode(isLogin ? 'signup' : 'login')} className="text-sm text-muted-foreground hover:text-foreground">
            {isLogin ? t('authModal.switch_to_signup') : t('authModal.switch_to_login')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
