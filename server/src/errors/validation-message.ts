import type {FastifySchemaValidationError} from 'fastify'
import {MAX_EXPENSE, MAX_MONEY, MAX_QUANTITY} from '../schemas/common.ts'

const labels: Record<string, string> = {
  date: 'Date',
  from: 'Start of the period',
  to: 'End of the period',
  productId: 'Product',
  productName: 'Product name',
  marketplaceId: 'Marketplace',
  quantity: 'Quantity',
  unitCost: 'Purchase price',
  unitPrice: 'Sale price',
  commission: 'Commission',
  logistics: 'Logistics',
  ads: 'Advertising'
}

const format = (value: number) => value.toLocaleString('en-US')

const money = (max: number) =>
  `enter an amount from 0 to ${format(max / 100)} ₽, up to two decimals`

const realDate = 'enter a real date'

const hints: Record<string, string> = {
  date: realDate,
  from: realDate,
  to: realDate,
  productId: 'choose a product from the list',
  productName: 'use 1 to 200 characters',
  marketplaceId: 'choose a marketplace',
  quantity: `enter a whole number from 1 to ${format(MAX_QUANTITY)}`,
  unitCost: money(MAX_MONEY),
  unitPrice: money(MAX_MONEY),
  commission: money(MAX_EXPENSE),
  logistics: money(MAX_EXPENSE),
  ads: money(MAX_EXPENSE)
}

export function validationError(error: FastifySchemaValidationError) {
  const field = String(
    error.params.missingProperty ?? error.instancePath.slice(1)
  )
  const code = 'VALIDATION_ERROR' as const
  if (!labels[field]) {
    return {message: 'Invalid request', code}
  }
  const hint =
    error.keyword === 'required' ? 'this field is required' : hints[field]
  return {message: `${labels[field]}: ${hint}`, code, params: {field}}
}
