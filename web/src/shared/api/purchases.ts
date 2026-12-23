import {infiniteQueryOptions, keepPreviousData} from '@tanstack/react-query'
import {get, post} from './client'
import {mergePages, nextOffset, PAGE_SIZE} from './page'
import type {Page} from './page'
import type {Period} from './report'

export interface Purchase {
  id: number
  date: string
  productId: number
  productName: string
  quantity: number
  unitCost: number
  total: number
  remaining: number
}

export interface NewPurchase {
  date: string
  productId?: number
  productName?: string
  quantity: number
  unitCost: number
}

export const purchasesQuery = ({from, to}: Period) =>
  infiniteQueryOptions({
    queryKey: ['purchases', {from, to}],
    queryFn: ({pageParam, signal}) =>
      get<Page<Purchase>>(
        '/purchases',
        {from, to, limit: PAGE_SIZE, offset: pageParam},
        signal
      ),
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    select: mergePages<Page<Purchase>>,
    placeholderData: keepPreviousData
  })

export const createPurchase = (purchase: NewPurchase) =>
  post<{id: number; productName: string}>('/purchases', purchase)
