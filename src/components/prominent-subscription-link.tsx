import { useState, useMemo, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Check, ScanQrCode, Link2 } from 'lucide-react';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { QRModal } from '@/components/qr-modal';
import { cn } from '@/lib/utils';
import type { ParsedLink } from '@/lib/linkParser';

interface ProminentSubscriptionLinkProps {
  hasChart?: boolean;
}

export const ProminentSubscriptionLink = memo(({ hasChart }: ProminentSubscriptionLinkProps) => {
  const { t } = useTranslation();
  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const subscriptionUrl = useMemo(
    () => `${window.location.origin}${window.location.pathname.replace(/\/info$/, '')}`,
    []
  );

  const handleCopy = useCallback(() => {
    copyToClipboard(subscriptionUrl, subscriptionUrl);
  }, [copyToClipboard, subscriptionUrl]);

  const handleShowQR = useCallback(() => {
    setQrModalOpen(true);
  }, []);

  const subscriptionLinkData = useMemo<ParsedLink>(
    () => ({
      protocol: 'unknown',
      name: t('config.subscriptionLink'),
      emoji: '📱',
      raw: subscriptionUrl,
    }),
    [subscriptionUrl, t]
  );

  return (
    <div className={cn('animate-fadeIn min-w-0', hasChart && 'order-2 lg:order-1')}>
      <div className="fx-glass rounded-3xl p-4 sm:p-5 space-y-3 h-full">
        <div className="flex items-center justify-between">
          <h2 className="page-section-title flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'var(--fx-sub-bg)', color: 'var(--fx-orange-2)' }}
            >
              <Link2 className="w-4 h-4" />
            </span>
            {t('config.title')}
          </h2>
        </div>

        <div
          className="p-3.5 rounded-2xl border-2 flex items-center gap-2.5 transition-colors"
          style={{
            background: 'var(--fx-sub-bg)',
            borderColor: 'var(--fx-border-orange)',
          }}
        >
          <div className="fx-logo-mark page-badge px-2 py-0.5 rounded-lg text-white shrink-0">
            SUB
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-xs sm:text-sm font-bold text-foreground truncate">
              {t('config.subscriptionLink')}
            </div>
            <div dir="ltr" className="font-mono text-xs text-muted-foreground truncate mt-0.5 text-start">
              {subscriptionUrl}
            </div>
          </div>

          <div className="flex gap-1.5 shrink-0">
            <button
              onClick={handleCopy}
              className={cn(
                'w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-all',
                isCopied(subscriptionUrl) ? 'fx-btn-primary' : 'fx-btn-ghost'
              )}
              title={t('qr.copy')}
            >
              {isCopied(subscriptionUrl) ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={handleShowQR}
              className="fx-btn-ghost w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
              title={t('qr.show')}
            >
              <ScanQrCode className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <QRModal link={subscriptionLinkData} open={qrModalOpen} onOpenChange={setQrModalOpen} />
    </div>
  );
});

ProminentSubscriptionLink.displayName = 'ProminentSubscriptionLink';
