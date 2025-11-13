

import React from 'react';
import { useTranslation } from '../i18n';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  return (
    <footer className="w-full py-4">
      <div className="text-center text-muted-foreground text-sm">
        <p>{t('footer.powered_by')}</p>
      </div>
    </footer>
  );
};

export default Footer;