import type {Shortage} from '../domain/fifo.ts'
import {ApiError} from './api-error.ts'

export function insufficientStock(productName: string, shortage: Shortage) {
  const date = new Date(shortage.date).toLocaleDateString('en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC'
  })
  const units = shortage.requested === 1 ? 'unit' : 'units'
  return new ApiError(
    409,
    'INSUFFICIENT_STOCK',
    `Not enough stock: "${productName}", sale on ${date} needs ` +
      `${shortage.requested} ${units}, ${shortage.available} available`,
    {
      productName,
      date: shortage.date,
      requested: shortage.requested,
      available: shortage.available
    }
  )
}
