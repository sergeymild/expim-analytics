import {queryOptions} from '@tanstack/react-query'
import {get} from './client'

export interface StockBatch {
  purchaseId: number
  date: string
  quantity: number
  remaining: number
  unitCost: number
  value: number
}

export const stockBatchesQuery = (productId: number, to?: string) =>
  queryOptions({
    queryKey: ['stock', {productId, to}],
    queryFn: ({signal}) => get<StockBatch[]>('/stock', {productId, to}, signal)
  })
