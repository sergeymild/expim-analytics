import type {Period} from '@/shared/api'

interface SavedPurchase {
  kind: 'purchase'
  date: string
  productName: string
  quantity: number
  unitCost: number
}

interface SavedSale {
  kind: 'sale'
  date: string
  productName: string
  marketplaceName: string
  quantity: number
  amount: number
}

export type SavedOperation = SavedPurchase | SavedSale

export const isOutside = (date: string, period: Period) =>
  (!!period.from && date < period.from) || (!!period.to && date > period.to)
