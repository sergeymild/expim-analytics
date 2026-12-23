import type {NewSale} from '@/shared/api'
import {today} from '@/shared/lib/date'
import type {Language} from '@/shared/lib/language'
import {
  parseQuantity,
  parseRoubles,
  toRoublesText
} from '@/shared/lib/number-input'
import type {FormError} from './form-error'
import {expenseError, orderAmount, priceError, quantityError} from './limits'
import {dateError} from './operation-date'

export interface SaleDraft {
  date: string
  marketplaceId: string
  product: string
  quantity: string
  unitPrice: string
  commission: string | null
  logistics: string
  ads: string
}

export type SaleErrors = Partial<Record<keyof SaleDraft, FormError>>

export const emptySale = (): SaleDraft => ({
  date: today(),
  marketplaceId: '',
  product: '',
  quantity: '',
  unitPrice: '',
  commission: null,
  logistics: '',
  ads: ''
})

export const saleAmount = (draft: SaleDraft, language: Language) =>
  orderAmount(draft.quantity, draft.unitPrice, language)

export const saleCommission = (draft: SaleDraft, language: Language) => {
  if (draft.commission !== null) return draft.commission
  const amount = saleAmount(draft, language)
  return amount === null ? '' : toRoublesText(Math.round(amount / 10), language)
}

const parseExpense = (text: string, language: Language) =>
  text.trim() ? parseRoubles(text, language) : 0

export const checkSale = (draft: SaleDraft, language: Language) => {
  const errors: SaleErrors = {}
  const quantity = parseQuantity(draft.quantity, language)
  const unitPrice = parseRoubles(draft.unitPrice, language)
  const commission = parseExpense(saleCommission(draft, language), language)
  const logistics = parseExpense(draft.logistics, language)
  const ads = parseExpense(draft.ads, language)

  const wrongDate = dateError(draft.date)
  if (wrongDate) errors.date = wrongDate
  if (!draft.marketplaceId) errors.marketplaceId = 'marketplace'
  if (!draft.product) errors.product = 'product'
  const wrongQuantity = quantityError(quantity)
  if (wrongQuantity) errors.quantity = wrongQuantity
  const wrongPrice = priceError(unitPrice)
  if (wrongPrice) errors.unitPrice = wrongPrice
  const wrongCommission = expenseError(commission)
  if (wrongCommission) errors.commission = wrongCommission
  const wrongLogistics = expenseError(logistics)
  if (wrongLogistics) errors.logistics = wrongLogistics
  const wrongAds = expenseError(ads)
  if (wrongAds) errors.ads = wrongAds

  if (
    quantity === null ||
    unitPrice === null ||
    commission === null ||
    logistics === null ||
    ads === null ||
    Object.keys(errors).length > 0
  ) {
    return {errors}
  }

  const sale: NewSale = {
    date: draft.date,
    marketplaceId: draft.marketplaceId,
    productId: Number(draft.product),
    quantity,
    unitPrice,
    commission,
    logistics,
    ads
  }
  return {errors, sale}
}
