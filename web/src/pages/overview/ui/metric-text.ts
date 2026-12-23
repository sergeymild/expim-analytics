import type {Metrics} from '@/shared/api'
import type {Locale} from '@/shared/i18n'
import {revenueShare} from '../model/drill'
import type {Metric} from '../model/drill'

export const formatMetric = (
  metrics: Metrics,
  metric: Metric,
  locale: Locale
) =>
  metric === 'margin'
    ? locale.formatPercent(metrics.margin)
    : locale.formatMoney(metrics[metric])

export const explainMetric = (
  metrics: Metrics,
  metric: Metric,
  locale: Locale
) => {
  const {t, formatMoney, formatPercent, formatUnits} = locale
  const units = formatUnits(metrics.quantity)
  const revenue = formatMoney(metrics.revenue)
  const cogs = formatMoney(metrics.cogs)
  const expenses = formatMoney(metrics.expenses)
  const profit = formatMoney(metrics.profit)

  if (metric === 'revenue') return t('explain.revenue', {units})
  if (metric === 'cogs') return t('explain.cogs', {units})
  if (metric === 'profit') {
    return t('explain.profit', {revenue, cogs, expenses})
  }
  if (metric === 'margin') return t('explain.margin', {profit, revenue})
  if (metric === 'expenses') {
    return t('explain.expenses', {
      commission: formatMoney(metrics.commission),
      logistics: formatMoney(metrics.logistics),
      ads: formatMoney(metrics.ads)
    })
  }
  return t('explain.share', {
    percent: formatPercent(revenueShare(metrics, metrics[metric])),
    revenue
  })
}
