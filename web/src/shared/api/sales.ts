import {infiniteQueryOptions, keepPreviousData} from '@tanstack/react-query'
import {get, post} from './client'
import {mergePages, nextOffset, PAGE_SIZE} from './page'
import type {Page} from './page'
import type {
  MarketplaceMetrics,
  Metrics,
  Period,
  ProductMetrics
} from './report'

export interface Allocation {
  purchaseId: number
  purchaseDate: string
  quantity: number
  unitCost: number
  cost: number
}

export interface Sale extends ProductMetrics, MarketplaceMetrics {
  id: number
  date: string
  unitPrice: number
  allocations: Allocation[]
}

export interface SalesFilter extends Period {
  productId?: number
  marketplaceId?: string
}

export interface SalesPage extends Page<Sale> {
  totals: Metrics
}

export interface NewSale {
  date: string
  productId: number
  marketplaceId: string
  quantity: number
  unitPrice: number
  commission: number
  logistics: number
  ads: number
}

export const salesQuery = ({from, to, productId, marketplaceId}: SalesFilter) =>
  infiniteQueryOptions({
    queryKey: ['sales', {from, to, productId, marketplaceId}],
    queryFn: ({pageParam, signal}) =>
      get<SalesPage>(
        '/sales',
        {
          from,
          to,
          productId,
          marketplaceId,
          limit: PAGE_SIZE,
          offset: pageParam
        },
        signal
      ),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    select: mergePages<SalesPage>,
    placeholderData: keepPreviousData
  })

export const createSale = (sale: NewSale) => post<{id: number}>('/sales', sale)
