import {queryOptions} from '@tanstack/react-query'
import {get} from './client'

export interface Product {
  id: number
  sku: string
  name: string
}

export interface Marketplace {
  id: string
  name: string
}

export interface Catalog {
  products: Product[]
  marketplaces: Marketplace[]
}

export const catalogQuery = () =>
  queryOptions({
    queryKey: ['catalog'],
    queryFn: ({signal}) => get<Catalog>('/catalog', {}, signal)
  })
