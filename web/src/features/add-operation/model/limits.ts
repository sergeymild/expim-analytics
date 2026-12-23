import type {Language} from '@/shared/lib/language'
import {parseQuantity, parseRoubles} from '@/shared/lib/number-input'

export const LIMITS = {
  maxQuantity: 1_000_000,
  maxPrice: 1_000_000_000,
  maxExpense: 1_000_000_000_000_000,
  maxName: 200
}

export const quantityError = (quantity: number | null) => {
  if (quantity === null) return 'quantity'
  if (quantity > LIMITS.maxQuantity) return 'maxQuantity'
}

export const priceError = (price: number | null) => {
  if (price === null) return 'money'
  if (price > LIMITS.maxPrice) return 'maxPrice'
}

export const expenseError = (expense: number | null) => {
  if (expense === null) return 'money'
  if (expense > LIMITS.maxExpense) return 'maxExpense'
}

export const nameError = (name: string) => {
  if (!name) return 'productName'
  if ([...name].length > LIMITS.maxName) return 'maxName'
}

export const orderAmount = (
  quantityText: string,
  priceText: string,
  language: Language
) => {
  const quantity = parseQuantity(quantityText, language)
  const price = parseRoubles(priceText, language)
  if (quantity === null || price === null) return null
  if (quantityError(quantity) || priceError(price)) return null
  return quantity * price
}
