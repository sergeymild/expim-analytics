import type {Metrics} from '@/shared/api'

export type Metric = Exclude<keyof Metrics, 'quantity'>

export interface SalesDrill {
  kind: 'sales'
  metric: Metric
  productId?: number
  marketplaceId?: string
  scope?: string
}

export interface StockDrill {
  kind: 'stock'
  productId?: number
}

export type Drill = SalesDrill | StockDrill

export const metricKey = (metric: Metric, metrics?: Metrics) =>
  metric === 'profit' && metrics && metrics.profit < 0
    ? 'metrics.loss'
    : (`metrics.${metric}` as const)

export const isLoss = (metrics: Metrics, metric: Metric) =>
  (metric === 'profit' || metric === 'margin') && metrics.profit < 0

export const revenueShare = (metrics: Metrics, amount: number) =>
  metrics.revenue > 0 ? amount / metrics.revenue : null
