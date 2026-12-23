export const ERROR_CODES = [
  'INSUFFICIENT_STOCK',
  'FUTURE_DATE',
  'INVALID_PERIOD',
  'PRODUCT_NOT_FOUND',
  'MARKETPLACE_NOT_FOUND',
  'VALIDATION_ERROR',
  'BAD_REQUEST',
  'NOT_FOUND',
  'INTERNAL_ERROR'
] as const

export type ErrorCode = (typeof ERROR_CODES)[number]

export type ErrorParams = Record<string, string | number>

export class ApiError extends Error {
  statusCode: number
  code: ErrorCode
  params?: ErrorParams

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    params?: ErrorParams
  ) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.params = params
  }
}
