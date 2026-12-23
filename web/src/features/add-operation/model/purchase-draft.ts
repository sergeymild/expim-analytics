import type {NewPurchase} from '@/shared/api'
import {today} from '@/shared/lib/date'
import type {Language} from '@/shared/lib/language'
import {parseQuantity, parseRoubles} from '@/shared/lib/number-input'
import type {FormError} from './form-error'
import {nameError, priceError, quantityError} from './limits'
import {dateError} from './operation-date'

export const NEW_PRODUCT = 'new'

export interface PurchaseDraft {
  date: string
  product: string
  productName: string
  quantity: string
  unitCost: string
}

export type PurchaseErrors = Partial<Record<keyof PurchaseDraft, FormError>>

export const emptyPurchase = (): PurchaseDraft => ({
  date: today(),
  product: '',
  productName: '',
  quantity: '',
  unitCost: ''
})

export const checkPurchase = (draft: PurchaseDraft, language: Language) => {
  const errors: PurchaseErrors = {}
  const isNew = draft.product === NEW_PRODUCT
  const productName = draft.productName.trim()
  const quantity = parseQuantity(draft.quantity, language)
  const unitCost = parseRoubles(draft.unitCost, language)

  const wrongDate = dateError(draft.date)
  if (wrongDate) errors.date = wrongDate
  if (!draft.product) errors.product = 'product'
  const wrongName = isNew && nameError(productName)
  if (wrongName) errors.productName = wrongName
  const wrongQuantity = quantityError(quantity)
  if (wrongQuantity) errors.quantity = wrongQuantity
  const wrongCost = priceError(unitCost)
  if (wrongCost) errors.unitCost = wrongCost

  if (
    quantity === null ||
    unitCost === null ||
    Object.keys(errors).length > 0
  ) {
    return {errors}
  }

  const purchase: NewPurchase = {
    date: draft.date,
    quantity,
    unitCost,
    ...(isNew ? {productName} : {productId: Number(draft.product)})
  }
  return {errors, purchase}
}
