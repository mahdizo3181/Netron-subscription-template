import { useSupportUrl } from '@/hooks/useUserData';
import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import type { FC } from 'react';

const FooterContent = () => {
  const { t } = useTranslation();
  const { supportUrl } = useSupportUrl();

  return (
    <div className="w-full pt-5 border-t border-[var(--fx-border)] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
      <div className="flex flex-wrap items-center gap-3">
        {supportUrl && (
          <>
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold hover:opacity-80 transition-opacity"
              style={{ color: 'var(--fx-orange-2)' }}
            >
              <MessageCircle className="w-4 h-4" />
              {t('userInfo.supportUrl')}
            </a>
            <span className="text-muted-foreground/50">•</span>
          </>
        )}
        <p className="text-muted-foreground">
          {t('brand.madeByPrefix')}{' '}
          <strong className="fx-brand-text font-extrabold">{t('brand.name')}</strong>
          {t('brand.madeBySuffix') ? ` ${t('brand.madeBySuffix')}` : ''}
        </p>
      </div>
      <span dir="ltr" className="font-mono text-xs text-muted-foreground/70">
        {t('brand.name')}
      </span>
    </div>
  );
};

export const Footer: FC = ({ ...props }) => {
  return (
    <footer className="relative w-full pb-8 pt-4 px-4" {...props}>
      <div className="container mx-auto max-w-7xl">
        <FooterContent />
      </div>
    </footer>
  );
};
