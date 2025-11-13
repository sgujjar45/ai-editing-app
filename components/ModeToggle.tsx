
import React from 'react';
import { AppMode } from '../App';
import { EditIcon } from './icons/EditIcon';
import { ImageIcon } from './icons/ImageIcon';
import { UsersIcon } from './icons/UsersIcon';
import { useTranslation } from '../i18n';

interface ModeToggleProps {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
}

const ModeToggle: React.FC<ModeToggleProps> = ({ mode, setMode }) => {
  const { t } = useTranslation();
  return (
    <nav className="w-full max-w-lg mb-8 flex p-1 bg-card rounded-xl border border-border" aria-label="Main navigation">
      <button
        onClick={() => setMode('edit')}
        className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
          mode === 'edit' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
        }`}
        aria-current={mode === 'edit' ? 'page' : undefined}
      >
        <EditIcon className="w-5 h-5" />
        {t('modeToggle.editor')}
      </button>
      <button
        onClick={() => setMode('generate')}
        className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
          mode === 'generate' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
        }`}
        aria-current={mode === 'generate' ? 'page' : undefined}
      >
        <ImageIcon className="w-5 h-5" />
        {t('modeToggle.generator')}
      </button>
      <button
        onClick={() => setMode('community')}
        className={`w-1/3 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
          mode === 'community' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
        }`}
        aria-current={mode === 'community' ? 'page' : undefined}
      >
        <UsersIcon className="w-5 h-5" />
        {t('modeToggle.community')}
      </button>
    </nav>
  );
};

export default ModeToggle;