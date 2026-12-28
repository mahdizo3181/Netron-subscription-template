"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { useTranslation } from "react-i18next"
import { TrendingUp } from "lucide-react"
import type { TooltipProps } from "recharts"
import { dateUtils } from "@/lib/dateFormatter"
import { cn } from "@/lib/utils"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart"

const chartConfig = {
  traffic: {
    label: "Traffic",
    color: "#ff6b00",
  },
} satisfies ChartConfig

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB", "TB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

interface TrafficDataPoint {
  period_start: string
  total_traffic: number
}

interface TrafficChartProps {
  data: TrafficDataPoint[]
  isLoading?: boolean
  error?: Error | null
  timeRange?: string
  onTimeRangeChange?: (range: string) => void
}

interface FormattedDataPoint {
  date: string
  traffic: number
  displayTraffic: number
  _bytes: number
  _period_start: string
}

interface CustomTrafficTooltipProps extends TooltipProps<number, string> {
  timeRange: string
}

const CustomTrafficTooltip = React.memo(function CustomTrafficTooltip({
  active,
  payload,
  timeRange,
}: CustomTrafficTooltipProps) {
  const { t, i18n } = useTranslation()

  if (!active || !payload || !payload.length) return null

  const data = payload[0].payload as FormattedDataPoint
  const d = dateUtils.toDayjs(data._period_start)
  let formattedDate: string
  const isShortRange = timeRange === "1h" || timeRange === "12h" || timeRange === "24h"

  try {
    if (i18n.language === 'fa') {
      formattedDate = isShortRange
        ? d.toDate().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false })
        : d.toDate().toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' })
    } else if (isShortRange) {
      formattedDate = d.format('YYYY/MM/DD HH:mm')
    } else {
      formattedDate = d.format('YYYY/MM/DD')
    }
  } catch {
    formattedDate = isShortRange ? d.format('YYYY/MM/DD HH:mm') : d.format('YYYY/MM/DD')
  }

  const isRTL = i18n.language === 'fa'

  return (
    <div
      className={cn(
        'min-w-[140px] rounded-xl border border-[var(--fx-border-orange)] bg-popover p-3 text-xs sm:text-sm shadow-xl',
        isRTL ? 'text-right' : 'text-left'
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="mb-1.5 font-semibold text-muted-foreground">
        <span dir="ltr" className="inline-block font-mono">
          {formattedDate}
        </span>
      </div>
      <div className="text-sm sm:text-base font-bold text-foreground">
        <span>{t('usage.totalUsage')}: </span>
        <span dir="ltr" className="inline-block font-mono" style={{ color: 'var(--fx-orange-2)' }}>
          {formatBytes(data._bytes)}
        </span>
      </div>
    </div>
  )
})

export const TrafficChart = React.memo(function TrafficChart({
  data,
  isLoading = false,
  error,
  timeRange = "7d",
  onTimeRangeChange,
}: TrafficChartProps) {
  const { t, i18n } = useTranslation()

  const filteredData = React.useMemo(() => {
    if (!data || data.length === 0) return []
    return data.map((point) => ({
      date: point.period_start,
      traffic: point.total_traffic / (1024 * 1024 * 1024),
      displayTraffic: parseFloat((point.total_traffic / (1024 * 1024 * 1024)).toFixed(2)),
      _bytes: point.total_traffic,
      _period_start: point.period_start,
    }))
  }, [data])

  const hasChartPoints = filteredData.length > 0
  const totalUsedBytes = React.useMemo(
    () => data?.reduce((sum, point) => sum + point.total_traffic, 0) ?? 0,
    [data]
  )

  const timeRangeOptions = React.useMemo(
    () => [
      { value: '1h', label: t('timeRange.1h') || '1h' },
      { value: '12h', label: t('timeRange.12h') || '12h' },
      { value: '24h', label: t('timeRange.24h') || '24h' },
      { value: '7d', label: t('timeRange.7d') || '7d' },
      { value: '30d', label: t('timeRange.30d') || '30d' },
      { value: '90d', label: t('timeRange.90d') || '90d' },
    ],
    [t]
  )

  return (
    <div className="fx-glass rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-4 h-full overflow-hidden">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <h2 className="page-section-title flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'var(--fx-sub-bg)', color: 'var(--fx-orange-2)' }}
            >
              <TrendingUp className="w-4 h-4" />
            </span>
            {t('usage.title')}
          </h2>
          {totalUsedBytes > 0 && (
            <span dir="ltr" className="font-mono text-sm font-bold" style={{ color: 'var(--fx-orange-2)' }}>
              {formatBytes(totalUsedBytes)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {timeRangeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onTimeRangeChange?.(option.value)}
              className={cn(
                'px-2.5 cursor-pointer py-1 text-xs font-semibold rounded-xl',
                timeRange === option.value ? 'fx-btn-primary' : 'fx-btn-ghost'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full pt-1 overflow-x-hidden">
        {error ? (
          <div className="h-[240px] w-full flex items-center justify-center text-destructive text-sm">
            {error.message || t('common.error')}
          </div>
        ) : (
          <div className="relative h-[240px] w-full">
            <ChartContainer config={chartConfig} className="aspect-auto h-[240px] w-full max-w-full">
              {hasChartPoints ? (
                <AreaChart data={filteredData} margin={{ top: 10, right: 6, left: 6, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillTrafficNetron" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff6b00" stopOpacity={0.48} />
                      <stop offset="65%" stopColor="#ff8c00" stopOpacity={0.14} />
                      <stop offset="100%" stopColor="#ff8c00" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="strokeTrafficNetron" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ff6b00" />
                      <stop offset="50%" stopColor="#ff8c00" />
                      <stop offset="100%" stopColor="#ffb347" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--fx-border)" strokeDasharray="4 4" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    minTickGap={16}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    tickFormatter={(value) => {
                      const d = dateUtils.toDayjs(value)
                      if (timeRange === "1h" || timeRange === "12h" || timeRange === "24h") {
                        if (i18n.language === 'fa') {
                          return d.toDate().toLocaleTimeString('fa-IR', { hour: "2-digit", minute: "2-digit", hour12: false })
                        }
                        return d.format('HH:mm')
                      }
                      if (i18n.language === 'fa') {
                        return d.toDate().toLocaleDateString('fa-IR', { month: "short", day: "numeric" })
                      }
                      return d.format('MMM D')
                    }}
                  />
                  <ChartTooltip cursor={false} content={<CustomTrafficTooltip timeRange={timeRange} />} />
                  <Area
                    dataKey="displayTraffic"
                    type="monotone"
                    fill="url(#fillTrafficNetron)"
                    stroke="url(#strokeTrafficNetron)"
                    strokeWidth={3}
                    animationDuration={700}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              ) : !isLoading ? (
                <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-muted-foreground text-sm">
                  <div className="w-10 h-10 rounded-full border border-dashed border-muted-foreground/40 flex items-center justify-center">
                    <span className="text-xs">—</span>
                  </div>
                  <span>{t('usage.noDataInRange')}</span>
                </div>
              ) : (
                <div className="h-full w-full" />
              )}
            </ChartContainer>

            {isLoading && (
              <div className="absolute inset-0 bg-background/70 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
                <span className="text-sm text-muted-foreground">{t('common.loading')}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
})
