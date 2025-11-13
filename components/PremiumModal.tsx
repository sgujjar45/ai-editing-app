
import React, { useEffect, useRef } from 'react';
import { CrownIcon } from './icons/CrownIcon';
import { MagicWandIcon } from './icons/MagicWandIcon';
import { UserIcon } from './icons/UserIcon';
import { ExpandIcon } from './icons/ExpandIcon';
import { DiamondIcon } from './icons/DiamondIcon';
import { useTranslation } from '../i18n';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

const FeatureItem: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <li className="flex items-start gap-4">
    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
      {icon}
    </div>
    <div>
      <h4 className="font-semibold text-foreground">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  </li>
);

const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  const { t } = useTranslation();
  const modalRef = useRef<HTMLDivElement>(null);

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
        modalRef.current?.removeEventListener('keydown', handleTabKey);
    };
  }, [isOpen, onClose]);


  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm"
      onMouseDown={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-card text-foreground rounded-2xl p-8 w-full max-w-lg border border-border"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-yellow-500/10 border-2 border-yellow-500/20 flex items-center justify-center mb-4">
            <CrownIcon className="w-8 h-8 text-yellow-400" />
          </div>
          <h2 id="premium-modal-title" className="text-3xl font-bold">{t('premiumModal.title')}</h2>
          <p className="mt-2 text-muted-foreground">
            {t('premiumModal.subtitle')}
          </p>
        </div>

        <ul className="mt-8 space-y-4">
            <FeatureItem icon={<MagicWandIcon className="w-5 h-5"/>} title={t('premiumModal.feature1_title')} description={t('premiumModal.feature1_desc')} />
            <FeatureItem icon={<UserIcon className="w-5 h-5"/>} title={t('premiumModal.feature2_title')} description={t('premiumModal.feature2_desc')} />
            <FeatureItem icon={<ExpandIcon className="w-5 h-5"/>} title={t('premiumModal.feature3_title')} description={t('premiumModal.feature3_desc')} />
            <FeatureItem icon={<DiamondIcon className="w-5 h-5"/>} title={t('premiumModal.feature4_title')} description={t('premiumModal.feature4_desc')} />
        </ul>

        <div className="mt-8 flex flex-col gap-3">
          <button
            onClick={onUpgrade}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            {t('premiumModal.upgrade_now')}
          </button>
          <button
            onClick={onClose}
            className="w-full text-muted-foreground font-medium py-2 rounded-lg hover:bg-accent transition-colors"
          >
            {t('premiumModal.maybe_later')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PremiumModal;