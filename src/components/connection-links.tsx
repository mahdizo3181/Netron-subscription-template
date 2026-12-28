import { useState, memo, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Check, ScanQrCode, Files, Download, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { parseLinks, type ParsedLink } from '@/lib/linkParser';
import {
  downloadTextFile,
  getWireGuardDownloadPayload,
  prepareSubscriptionContentForCopy,
} from '@/lib/subscriptionConfig';
import { QRModal } from '@/components/qr-modal';
import { useDir } from '@/hooks/useDir';
import { cn } from '@/lib/utils';

interface ConnectionLinksProps {
  links: string[];
}

export const ConnectionLinks = memo(({ links }: ConnectionLinksProps) => {
  const { t } = useTranslation();
  const dir = useDir();
  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const [selectedLink, setSelectedLink] = useState<ParsedLink | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copyAllSuccess, setCopyAllSuccess] = useState(false);
  const copyAllTimeoutRef = useRef<number | null>(null);

  const parsedLinks = useMemo(() => parseLinks(links), [links]);

  const subscriptionUrl = useMemo(
    () => `${window.location.origin}${window.location.pathname.replace(/\/info$/, '')}`,
    []
  );

  const allConfigsText = useMemo(() => {
    const allConfigs = parsedLinks.map((link) => link.raw);
    return allConfigs.join('\n');
  }, [parsedLinks]);

  const handleCopy = useCallback(
    (link: ParsedLink) => {
      const prepared = prepareSubscriptionContentForCopy(link.raw);
      copyToClipboard(prepared.content, `${link.raw}:config`);
    },
    [copyToClipboard]
  );

  const handleCopySubscription = useCallback(() => {
    copyToClipboard(subscriptionUrl, subscriptionUrl);
  }, [copyToClipboard, subscriptionUrl]);

  const handleShowQR = useCallback((link: ParsedLink) => {
    setSelectedLink(link);
    setQrModalOpen(true);
  }, []);

  const handleCopyAll = useCallback(() => {
    if (copyAllTimeoutRef.current) {
      clearTimeout(copyAllTimeoutRef.current);
    }

    const prepared = prepareSubscriptionContentForCopy(allConfigsText);
    copyToClipboard(prepared.content, allConfigsText);
    setCopyAllSuccess(true);

    copyAllTimeoutRef.current = window.setTimeout(() => {
      setCopyAllSuccess(false);
    }, 2000);
  }, [copyToClipboard, allConfigsText]);

  const handleDownloadWireGuard = useCallback(
    (link: ParsedLink) => {
      try {
        const payload = getWireGuardDownloadPayload(link.raw);
        if (!payload) {
          throw new Error('WireGuard config not available');
        }

        downloadTextFile(payload.content, payload.fileName);
        toast.success(t('configActions.downloadStarted'));
      } catch (error) {
        console.error('Failed to download WireGuard config:', error);
        toast.error(t('configActions.downloadFailed'));
      }
    },
    [t]
  );

  const getProtocolBadge = useCallback((protocol: ParsedLink['protocol']) => {
    if (protocol === 'unknown') return 'SUB';
    if (protocol === 'shadowsocks') return 'SS';
    if (protocol === 'wireguard') return 'WG';
    if (protocol === 'hysteria') return 'HY2';
    return protocol.toUpperCase();
  }, []);

  return (
    <div className="fx-glass rounded-3xl p-4 sm:p-5 flex flex-col gap-3 h-full animate-fadeIn">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="page-section-title flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'var(--fx-sub-bg)', color: 'var(--fx-orange-2)' }}
          >
            <Link2 className="w-4 h-4" />
          </span>
          {t('config.title')}
        </h2>
        <button
          onClick={handleCopyAll}
          className="fx-btn-primary cursor-pointer flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl"
          title={copyAllSuccess ? t('apps.copyAllSuccess') : t('apps.copyAll')}
        >
          {copyAllSuccess ? <Check className="w-3.5 h-3.5" /> : <Files className="w-3.5 h-3.5" />}
          <span>{copyAllSuccess ? t('apps.copyAllSuccess') : t('apps.copyAll')}</span>
        </button>
      </div>

      {/* Prominent Subscription Link */}
      <div
        className="p-3 rounded-2xl border-2 flex items-center gap-2.5 transition-colors"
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
            onClick={handleCopySubscription}
            className={cn(
              'w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-all',
              isCopied(subscriptionUrl) ? 'fx-btn-primary' : 'fx-btn-ghost'
            )}
            title={t('qr.copy')}
          >
            {isCopied(subscriptionUrl) ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() =>
              handleShowQR({
                protocol: 'unknown',
                name: t('config.subscriptionLink'),
                emoji: '📱',
                raw: subscriptionUrl,
              })
            }
            className="fx-btn-ghost w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
            title={t('qr.show')}
          >
            <ScanQrCode className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Individual Config Rows */}
      <div className="space-y-2 max-h-[340px] overflow-y-auto">
        {parsedLinks.map((link, index) => {
          const copied = isCopied(`${link.raw}:config`);

          return (
            <div
              key={index}
              className="flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl border transition-colors hover:border-[var(--fx-border-orange)]"
              style={{
                background: 'var(--fx-card-solid)',
                borderColor: 'var(--fx-border)',
              }}
            >
              <div
                className="page-badge px-2 py-0.5 rounded-lg shrink-0 border"
                style={{
                  background: 'rgba(255, 107, 0, 0.14)',
                  borderColor: 'rgba(255, 140, 0, 0.28)',
                  color: 'var(--fx-orange-3)',
                }}
              >
                {getProtocolBadge(link.protocol)}
              </div>

              {link.emoji && <span className="text-sm shrink-0">{link.emoji}</span>}

              <div
                dir="ltr"
                className={cn(
                  'text-xs sm:text-sm font-medium text-foreground flex-1 min-w-0 truncate',
                  dir === 'rtl' ? 'text-right' : 'text-left'
                )}
              >
                {link.name}
              </div>

              <div className="flex gap-1.5 shrink-0">
                {getWireGuardDownloadPayload(link.raw) && (
                  <button
                    onClick={() => handleDownloadWireGuard(link)}
                    className="fx-btn-ghost w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
                    title={t('configActions.downloadWireGuard')}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => handleCopy(link)}
                  className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-all',
                    copied ? 'fx-btn-primary' : 'fx-btn-ghost'
                  )}
                  title={link.protocol === 'unknown' ? t('qr.copy') : t('configActions.copyConfig')}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleShowQR(link)}
                  className="fx-btn-ghost w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer"
                  title={t('qr.show')}
                >
                  <ScanQrCode className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {selectedLink && (
        <QRModal link={selectedLink} open={qrModalOpen} onOpenChange={setQrModalOpen} />
      )}
    </div>
  );
});
