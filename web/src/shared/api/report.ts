import {keepPreviousData, queryOptions} from '@tanstack/react-query'
import {get} from './client'

export interface Period {
  from?: string
  to?: string
}

export interface Metrics {
  quantity: number
  revenue: number
  cogs: number
  commission: number
  logistics: number
  ads: number
  expenses: number
  profit: number
  margin: number | null
}

export interface ProductMetrics extends Metrics {
  productId: number
  productName: string
}

export interface MarketplaceMetrics extends Metrics {
  marketplaceId: string
  marketplaceName: string
}

export interface DayMetrics {
  date: string
  revenue: number
  cogs: number
  expenses: number
  profit: number
}

export interface StockItem {
  productId: number
  productName: string
  quantity: number
  value: number
  batchCount: number
}

export interface Stock {
  quantity: number
  value: number
  items: StockItem[]
}

export interface Report {
  totals: Metrics
  products: ProductMetrics[]
  marketplaces: MarketplaceMetrics[]
  rows: (ProductMetrics & MarketplaceMetrics)[]
  daily: DayMetrics[]
  stock: Stock
}

export const reportQuery = ({from, to}: Period) =>
  queryOptions({
    queryKey: ['report', {from, to}],
    queryFn: ({signal}) => get<Report>('/report', {from, to}, signal),
    placeholderData: keepPreviousData
  })
