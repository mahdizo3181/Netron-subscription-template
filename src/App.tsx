import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useUserInfo, useConfigData, useChartData } from '@/hooks/useUserData';
import { useLanguage } from '@/hooks/useLanguage';
import { Layout } from '@/components/layout';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSwitcher } from '@/components/language-switcher';
import { OnlineBadge } from '@/components/online-badge';
import { TrafficChart } from '@/components/traffic-chart';
import { ConnectionLinks } from '@/components/connection-links';
import { ProminentSubscriptionLink } from '@/components/prominent-subscription-link';
import { AppsList } from '@/components/AppsList';
import { FoxLogo } from '@/components/fox-logo';
import { formatRelativeExpiry, formatDate, formatTimeAgo } from '@/lib/dateFormatter';
import { RefreshCcw, Bell, Info, X, Database, Calendar, Activity, Smartphone } from 'lucide-react';
import { useDir } from '@/hooks/useDir';
import { cn } from './lib/utils';
import type { UsageDataPoint } from '@/types/user';

const isUsageDataSeries = (value: unknown): value is UsageDataPoint[] => Array.isArray(value);

const getChartUsageData = (stats: unknown): UsageDataPoint[] => {
  if (!stats || typeof stats !== 'object' || Array.isArray(stats)) {
    return [];
  }

  return Object.values(stats).find(isUsageDataSeries) ?? [];
};

const RING_RADIUS = 66;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const STATUS_STYLES = {
  active: {
    color: 'text-[#ea580c] dark:text-[#ff8c00]',
    dot: 'bg-[#ea580c] dark:bg-[#ff8c00]',
    badge: 'bg-[#ff6b00]/10 dark:bg-[#ff8c00]/15 border-[#ea580c]/30 dark:border-[#ff8c00]/35 text-[#c2410c] dark:text-[#ffb347]',
    ringStroke: 'var(--fx-orange-2)',
    remainingColor: 'text-[#ea580c] dark:text-[#ffb347]',
    glowClass: 'hero-status-active',
    ping: true,
  },
  on_hold: {
    color: 'text-[#7c3aed] dark:text-[#a78bfa]',
    dot: 'bg-[#7c3aed] dark:bg-[#a78bfa]',
    badge: 'bg-[#8b5cf6]/10 dark:bg-[#8b5cf6]/15 border-[#7c3aed]/30 dark:border-[#a78bfa]/35 text-[#6d28d9] dark:text-[#c4b5fd]',
    ringStroke: '#a78bfa',
    remainingColor: 'text-[#6d28d9] dark:text-[#c4b5fd]',
    glowClass: 'hero-status-on_hold',
    ping: false,
  },
  limited: {
    color: 'text-[#dc2626] dark:text-[#ef4444]',
    dot: 'bg-[#dc2626] dark:bg-[#ef4444]',
    badge: 'bg-[#ef4444]/10 dark:bg-[#ef4444]/15 border-[#dc2626]/30 dark:border-[#ef4444]/35 text-[#b91c1c] dark:text-[#fca5a5]',
    ringStroke: '#ef4444',
    remainingColor: 'text-[#dc2626] dark:text-[#f87171]',
    glowClass: 'hero-status-limited',
    ping: false,
  },
  expired: {
    color: 'text-[#e11d48] dark:text-[#fb7185]',
    dot: 'bg-[#e11d48] dark:bg-[#fb7185]',
    badge: 'bg-[#f43f5e]/10 dark:bg-[#f43f5e]/15 border-[#e11d48]/30 dark:border-[#f43f5e]/35 text-[#be123c] dark:text-[#fda4af]',
    ringStroke: '#f43f5e',
    remainingColor: 'text-muted-foreground',
    glowClass: 'hero-status-expired',
    ping: false,
  },
  disabled: {
    color: 'text-[#52525b] dark:text-[#94a3b8]',
    dot: 'bg-[#52525b] dark:bg-[#94a3b8]',
    badge: 'bg-[#71717a]/10 dark:bg-[#94a3b8]/15 border-[#71717a]/25 dark:border-[#94a3b8]/30 text-[#3f3f46] dark:text-[#cbd5e1]',
    ringStroke: '#71717a',
    remainingColor: 'text-muted-foreground',
    glowClass: 'hero-status-disabled',
    ping: false,
  },
} as const;

function App() {
  const { t, i18n } = useTranslation();
  useLanguage();
  const [timeRange, setTimeRange] = useState('7d');
  const [showReminder, setShowReminder] = useState(true);

  const { startTime, period } = useMemo(() => {
    const now = new Date();
    const start = new Date();
    let selectedPeriod = 'hour';

    switch (timeRange) {
      case '1h':
        start.setTime(now.getTime() - 1 * 60 * 60 * 1000);
        selectedPeriod = 'minute';
        break;
      case '12h':
        start.setTime(now.getTime() - 12 * 60 * 60 * 1000);
        selectedPeriod = 'hour';
        break;
      case '24h':
        start.setTime(now.getTime() - 24 * 60 * 60 * 1000);
        selectedPeriod = 'hour';
        break;
      case '7d':
        start.setTime(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        selectedPeriod = 'day';
        break;
      case '30d':
        start.setTime(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        selectedPeriod = 'day';
        break;
      case '90d':
        start.setTime(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        selectedPeriod = 'day';
        break;
      default:
        start.setTime(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        selectedPeriod = 'day';
    }

    return { startTime: start, period: selectedPeriod };
  }, [timeRange]);

  const { data, headers, error, isLoading, isValidating, refresh } = useUserInfo();
  const { data: configData } = useConfigData();

  const hasInitialData = typeof window !== 'undefined' && window.__INITIAL_DATA__?.user;
  const hasData = data || hasInitialData;
  const effectiveData = data || (hasInitialData ? window.__INITIAL_DATA__?.user : undefined);

  const rawAnnounceHeader = useMemo(() => {
    if (!headers) return null;
    return headers.announce ?? null;
  }, [headers]);

  const announcementMessage = useMemo(() => {
    if (!rawAnnounceHeader || typeof rawAnnounceHeader !== 'string') return null;

    const announce = rawAnnounceHeader;

    if (announce.startsWith('base64:')) {
      try {
        const base64Data = announce.substring(7).trim();
        if (!base64Data) return null;
        return decodeURIComponent(escape(atob(base64Data)));
      } catch (err) {
        console.warn('Failed to decode base64 announcement:', err, 'Raw value:', announce);
        return announce.substring(7);
      }
    }

    try {
      return decodeURIComponent(announce);
    } catch {
      return announce;
    }
  }, [rawAnnounceHeader]);

  const announceUrl = useMemo(() => {
    const url = headers?.['announce-url'];
    return typeof url === 'string' && url.trim().length > 0 ? url : null;
  }, [headers]);

  const hasAnnouncement = useMemo(() => {
    const hasMessage = typeof announcementMessage === 'string' && announcementMessage.trim().length > 0;
    return hasMessage || !!announceUrl;
  }, [announcementMessage, announceUrl]);

  const { chartData, chartError } = useChartData(startTime, period, true);
  const dir = useDir();

  const normalizedStatus = useMemo(() => {
    if (!effectiveData?.status) return 'active';
    const status = String(effectiveData.status).toLowerCase();
    const validStatuses = ['active', 'disabled', 'limited', 'expired', 'on_hold'];
    return validStatuses.includes(status) ? status : 'active';
  }, [effectiveData?.status]);

  const usagePercentage = useMemo(() => {
    if (!effectiveData || !effectiveData.data_limit || effectiveData.data_limit === 0 || !effectiveData.used_traffic) {
      return 0;
    }
    const percentage = (effectiveData.used_traffic / effectiveData.data_limit) * 100;
    return Math.min(isNaN(percentage) ? 0 : percentage, 100);
  }, [effectiveData]);

  const expiryInfo = useMemo(() => {
    if (!effectiveData) return { status: '', time: '', isExpired: false };

    if (effectiveData.status === 'on_hold') {
      if (!effectiveData.on_hold_expire_duration || effectiveData.on_hold_expire_duration === 0) {
        return {
          status: t('userInfo.available'),
          time: t('userInfo.noTimeLimit'),
          isExpired: false,
        };
      }

      const days = Math.floor(effectiveData.on_hold_expire_duration / 86400);
      const hours = Math.floor((effectiveData.on_hold_expire_duration % 86400) / 3600);

      let timeText = '';
      if (days > 0) {
        timeText = `${days} ${t(days === 1 ? 'time.day' : 'time.days')}`;
        if (hours > 0 && days < 30) {
          timeText += ` ${hours} ${t(hours === 1 ? 'time.hour' : 'time.hours')}`;
        }
      } else if (hours > 0) {
        timeText = `${hours} ${t(hours === 1 ? 'time.hour' : 'time.hours')}`;
      }

      return {
        status: t('userInfo.available'),
        time: timeText,
        isExpired: false,
      };
    }

    return formatRelativeExpiry(effectiveData.expire, t);
  }, [effectiveData, t]);

  const isUserOnline = useMemo(() => {
    if (!effectiveData?.online_at) return false;
    return formatTimeAgo(effectiveData.online_at, t).isOnline;
  }, [effectiveData?.online_at, t]);

  const formatBytes = (bytes: number) => {
    if (!bytes || bytes === 0 || isNaN(bytes)) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    if (i < 0 || i >= sizes.length) return '0 B';
    const value = bytes / Math.pow(k, i);
    return `${value.toFixed(2)} ${sizes[i]}`;
  };

  const formatBytesCompact = (bytes: number) => {
    if (!bytes || bytes === 0 || isNaN(bytes)) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    if (i < 0 || i >= sizes.length) return '0 B';
    const value = bytes / Math.pow(k, i);
    return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${sizes[i]}`;
  };

  if (isLoading && !hasData) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-muted border-t-primary rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <FoxLogo className="w-8 h-8 text-primary animate-pulse" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error && !hasData && !isLoading && !isValidating) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[80vh] px-4">
          <div className="fx-glass text-center space-y-5 p-8 rounded-3xl max-w-md w-full">
            <div className="mx-auto w-14 h-14 rounded-2xl fx-logo-mark flex items-center justify-center text-white">
              <FoxLogo className="w-8 h-8" />
            </div>
            <p className="text-xl font-bold text-destructive">{t('dashboard.error')}</p>
            <p className="text-sm text-muted-foreground">{error.message}</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!effectiveData) return null;

  const statusStyle = STATUS_STYLES[normalizedStatus as keyof typeof STATUS_STYLES] || STATUS_STYLES.disabled;
  const hasDataLimit = Boolean(effectiveData.data_limit && effectiveData.data_limit > 0);
  const remainingBytes = hasDataLimit
    ? Math.max(0, (effectiveData.data_limit || 0) - (effectiveData.used_traffic || 0))
    : 0;

  return (
    <Layout>
      <div className="container relative px-4 pt-7 sm:pt-10 pb-8 mx-auto max-w-7xl space-y-5 sm:space-y-6">
        {/* Header: NetRon Fox Mark + Brand + User/Online + Tools */}
        <header className="flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-3 min-w-0">
            <div className="fx-logo-mark relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white shrink-0">
              <FoxLogo className="w-7 h-7 sm:w-8 sm:h-8" />
              <span
                className={cn(
                  'absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full border-2 border-background',
                  isUserOnline ? 'bg-green-500 fx-live-dot' : 'bg-[#ff8c00] fx-live-dot'
                )}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="fx-brand-text text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
                  {t('brand.name')}
                </h1>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-medium border hidden sm:inline-flex"
                  style={{
                    background: 'var(--fx-sub-bg)',
                    color: 'var(--fx-orange-3)',
                    borderColor: 'var(--fx-border-orange)',
                  }}
                >
                  {t('dashboard.title')}
                </span>
              </div>

              <div className="flex min-w-0 items-center gap-2 mt-1 flex-wrap">
                <p
                  dir="ltr"
                  title={effectiveData.username}
                  className="max-w-[44vw] truncate text-start text-xs sm:text-sm font-semibold text-foreground sm:max-w-[16rem] md:max-w-[20rem]"
                >
                  {effectiveData.username}
                </p>
                <div className="shrink-0">
                  <OnlineBadge lastOnline={effectiveData.online_at} showText />
                </div>
                <button
                  onClick={() => {
                    if (!isValidating && normalizedStatus !== 'disabled') {
                      refresh();
                    }
                  }}
                  disabled={isValidating || normalizedStatus === 'disabled'}
                  className="shrink-0 cursor-pointer rounded-lg p-1 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-50 hover:opacity-80 transition-opacity"
                  title={normalizedStatus === 'disabled' ? 'Account disabled' : 'Refresh data'}
                  aria-label={normalizedStatus === 'disabled' ? 'Account disabled' : 'Refresh data'}
                >
                  <RefreshCcw
                    className={cn(
                      'w-3.5 h-3.5 transition-all duration-500',
                      isValidating
                        ? 'animate-spin text-primary'
                        : normalizedStatus === 'disabled'
                          ? 'text-muted-foreground/50'
                          : 'text-muted-foreground hover:text-primary'
                    )}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        {/* White-label Reminder Banner (safe for resellers — no channel link) */}
        {showReminder && (
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-2xl border animate-fadeIn"
            style={{
              background: 'var(--fx-notice-bg)',
              borderColor: 'var(--fx-notice-border)',
            }}
          >
            <div
              className="shrink-0 w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(255, 140, 0, 0.18)', color: 'var(--fx-orange-2)' }}
            >
              <Info className="w-3.5 h-3.5" />
            </div>
            <p className="flex-1 min-w-0 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--fx-notice-text)' }}>
              <span className="font-bold" style={{ color: 'var(--fx-orange-2)' }}>
                {t('reminder.title')}{' '}
              </span>
              {t('reminder.body')}
            </p>
            <button
              onClick={() => setShowReminder(false)}
              className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer p-1 rounded-md transition-opacity"
              style={{ color: 'var(--fx-notice-text)' }}
              aria-label="Close reminder"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Optional Panel Announcement (from PasarGuard announce header) */}
        {hasAnnouncement && (
          <div
            className="flex items-start gap-3 px-4 py-3 rounded-2xl border animate-fadeIn"
            style={{
              background: 'var(--fx-notice-bg)',
              borderColor: 'var(--fx-notice-border)',
            }}
          >
            <div
              className="shrink-0 mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(255, 140, 0, 0.18)', color: 'var(--fx-orange-2)' }}
            >
              <Bell className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs sm:text-sm font-bold mb-0.5" style={{ color: 'var(--fx-orange-2)' }}>
                {t('userInfo.announcement')}
              </div>
              {announcementMessage && (
                <p className="text-xs sm:text-sm whitespace-pre-wrap break-words" style={{ color: 'var(--fx-notice-text)' }}>
                  {announcementMessage}
                </p>
              )}
              {announceUrl && (
                <a
                  href={announceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1 text-xs sm:text-sm font-semibold underline underline-offset-4 hover:opacity-80"
                  style={{ color: 'var(--fx-orange-2)' }}
                >
                  {t('userInfo.viewAnnouncement')}
                </a>
              )}
            </div>
          </div>
        )}

        {/* Hero Status Card + 3 Side Stat Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Main Status Card (2 cols) */}
          <div
            className={cn(
              'lg:col-span-2 fx-glass relative rounded-3xl p-5 sm:p-7 overflow-hidden flex flex-col justify-between animate-fadeIn',
              statusStyle.glowClass
            )}
          >
            <FoxLogo
              className={cn('fox-watermark', dir === 'rtl' ? '-left-[18px]' : '-right-[18px]')}
            />

            <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 mb-6">
              <div className="space-y-1.5">
                <div className={cn('inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-bold border', statusStyle.badge)}>
                  <span className={cn('w-2.5 h-2.5 rounded-full', statusStyle.dot, statusStyle.ping && 'animate-pulse')} />
                  <span>{t(`status.${normalizedStatus}`)}</span>
                </div>
                <p className="text-xs text-muted-foreground">{t('userInfo.status')}</p>
              </div>

              <div className="text-end">
                <div className={cn('text-xs font-medium', expiryInfo.isExpired ? statusStyle.color : 'text-muted-foreground')}>
                  {expiryInfo.status}
                </div>
                <p className={cn('text-xl sm:text-2xl font-extrabold mt-0.5', statusStyle.color)}>
                  {expiryInfo.time}
                </p>
              </div>
            </div>

            {/* Responsive Default Circular Progress Ring + Breakdown */}
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
              <div className="relative w-36 h-36 sm:w-40 sm:h-40 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                  <circle
                    cx="80"
                    cy="80"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="var(--fx-track)"
                    strokeWidth="12"
                  />
                  {usagePercentage > 0 && (
                    <circle
                      cx="80"
                      cy="80"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={statusStyle.ringStroke}
                      strokeWidth="12"
                      strokeLinecap={usagePercentage >= 100 ? 'butt' : 'round'}
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={RING_CIRCUMFERENCE * (1 - usagePercentage / 100)}
                      className="transition-all duration-1000 ease-out"
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className="text-xs font-medium text-muted-foreground">{t('userInfo.remainingShort')}</span>
                  <span dir="ltr" className="font-mono text-xl font-extrabold mt-0.5 leading-tight text-foreground">
                    {hasDataLimit ? formatBytesCompact(remainingBytes) : '∞'}
                  </span>
                  <span dir="ltr" className="font-mono text-xs mt-0.5 text-muted-foreground/80">
                    {hasDataLimit
                      ? `${t('userInfo.of')} ${formatBytesCompact(effectiveData.data_limit || 0)}`
                      : t('userInfo.unlimited')}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-3">
                <div className="flex items-center justify-between py-2.5 border-b border-[var(--fx-border)]">
                  <span className="text-xs sm:text-sm text-muted-foreground">{t('userInfo.totalLimit')}</span>
                  <span dir="ltr" className="font-mono text-base sm:text-lg font-bold text-foreground">
                    {hasDataLimit ? formatBytes(effectiveData.data_limit || 0) : t('userInfo.unlimited')}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-[var(--fx-border)]">
                  <span className="text-xs sm:text-sm text-muted-foreground">{t('userInfo.usedTraffic')}</span>
                  <span dir="ltr" className="font-mono text-base sm:text-lg font-bold text-foreground">
                    {formatBytes(effectiveData.used_traffic || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-xs sm:text-sm text-muted-foreground">{t('remaining')}</span>
                  <span dir="ltr" className={cn('font-mono text-base sm:text-lg font-bold', statusStyle.remainingColor)}>
                    {!hasDataLimit ? '∞' : formatBytes(remainingBytes)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Side Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
            <div className="fx-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">{t('userInfo.lifetimeTraffic')}</span>
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'var(--fx-sub-bg)', color: 'var(--fx-orange-2)' }}
                >
                  <Database className="w-4 h-4" />
                </span>
              </div>
              <div dir="ltr" className="font-mono text-xl sm:text-2xl font-extrabold mt-2 text-foreground text-start">
                {formatBytes(effectiveData.lifetime_used_traffic || 0)}
              </div>
            </div>

            <div className="fx-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {effectiveData.status === 'on_hold' ? t('userInfo.duration') : t('userInfo.expiryDate')}
                </span>
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'var(--fx-sub-bg)', color: 'var(--fx-orange-2)' }}
                >
                  <Calendar className="w-4 h-4" />
                </span>
              </div>
              {(() => {
                if (effectiveData.status === 'on_hold') {
                  if (!effectiveData.on_hold_expire_duration || effectiveData.on_hold_expire_duration === 0) {
                    return <div className="text-base sm:text-lg font-bold mt-2 text-foreground">{t('userInfo.noTimeLimit')}</div>;
                  }
                  const days = Math.floor(effectiveData.on_hold_expire_duration / 86400);
                  const hours = Math.floor((effectiveData.on_hold_expire_duration % 86400) / 3600);
                  return (
                    <div dir={dir === 'rtl' ? 'rtl' : 'ltr'} className="text-base sm:text-lg font-bold mt-2 text-foreground">
                      {days > 0
                        ? `${days} ${t(days === 1 ? 'time.day' : 'time.days')}`
                        : hours > 0
                          ? `${hours} ${t(hours === 1 ? 'time.hour' : 'time.hours')}`
                          : t('userInfo.noTimeLimit')}
                    </div>
                  );
                }
                const isUnlimited = !effectiveData.expire || effectiveData.expire === '0' || effectiveData.expire === '';
                return (
                  <div dir="ltr" className="font-mono text-base sm:text-lg font-bold mt-2 text-foreground text-start">
                    {isUnlimited
                      ? t('userInfo.noTimeLimit')
                      : formatDate(effectiveData.expire, i18n.language === 'fa' ? 'fa-IR' : i18n.language)}
                  </div>
                );
              })()}
            </div>

            <div className="fx-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">{t('userInfo.lastOnline')}</span>
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    background: isUserOnline ? 'rgba(34, 197, 94, 0.14)' : 'var(--fx-sub-bg)',
                    color: isUserOnline ? '#22c55e' : 'var(--fx-orange-2)',
                  }}
                >
                  <Activity className="w-4 h-4" />
                </span>
              </div>
              <div dir="ltr" className="flex flex-wrap items-center gap-2 mt-2">
                <OnlineBadge lastOnline={effectiveData.online_at} />
                <span className="font-mono text-sm sm:text-base font-semibold text-foreground break-all">
                  {effectiveData.online_at
                    ? formatDate(effectiveData.online_at, i18n.language === 'fa' ? 'fa-IR' : i18n.language)
                    : t('notConnectedYet')}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Connection Links & Usage Chart */}
        {(() => {
          const hasLinks = configData?.links && configData.links.length > 0;
          const hasChartContainer = !chartError;

          if (!hasLinks && !hasChartContainer) {
            return null;
          }

          const usageData = getChartUsageData(chartData?.stats);
          const isChartLoading = !chartError && !chartData;

          return (
            <section className={cn('grid grid-cols-1 gap-5 w-full', hasLinks && hasChartContainer && 'lg:grid-cols-2')}>
              {hasLinks ? (
                <div className={hasChartContainer ? 'order-2 lg:order-1 min-w-0' : 'min-w-0'}>
                  <ConnectionLinks links={configData.links} />
                </div>
              ) : (
                <ProminentSubscriptionLink hasChart={hasChartContainer} />
              )}

              {hasChartContainer && (
                <div className={cn('animate-fadeIn w-full min-w-0', hasLinks && 'order-1 lg:order-2')}>
                  <TrafficChart
                    data={usageData}
                    isLoading={isChartLoading}
                    error={chartError}
                    timeRange={timeRange}
                    onTimeRangeChange={setTimeRange}
                  />
                </div>
              )}
            </section>
          );
        })()}

        {/* Apps Divider */}
        <div className="py-2">
          <div className="flex items-center gap-3 animate-fadeIn">
            <div
              className="flex-1 h-px"
              style={{ background: 'linear-gradient(to right, transparent, var(--fx-border-orange), transparent)' }}
            />
            <div
              className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 border"
              style={{
                background: 'var(--fx-sub-bg)',
                borderColor: 'var(--fx-border-orange)',
                color: 'var(--fx-orange-3)',
              }}
            >
              <Smartphone className="w-4 h-4" />
              {t('apps.title')}
            </div>
            <div
              className="flex-1 h-px"
              style={{ background: 'linear-gradient(to right, transparent, var(--fx-border-orange), transparent)' }}
            />
          </div>
        </div>

        {/* Client Apps Section */}
        <section>
          <AppsList />
        </section>
      </div>
    </Layout>
  );
}

export default App;
