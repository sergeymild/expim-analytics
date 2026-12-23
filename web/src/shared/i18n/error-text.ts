import {ApiError} from '@/shared/api'
import {useLocale} from './use-locale'

const PLAIN_CODES = [
  'NETWORK',
  'FUTURE_DATE',
  'INVALID_PERIOD',
  'PRODUCT_NOT_FOUND',
  'MARKETPLACE_NOT_FOUND',
  'BAD_REQUEST',
  'NOT_FOUND',
  'INTERNAL_ERROR'
] as const

const FIELDS = [
  'date',
  'from',
  'to',
  'productId',
  'productName',
  'marketplaceId',
  'quantity',
  'unitCost',
  'unitPrice',
  'commission',
  'logistics',
  'ads'
] as const

export const useErrorText = () => {
  const {t, formatDate, formatUnits} = useLocale()

  return (error: Error) => {
    if (!(error instanceof ApiError)) return error.message
    const {code, params} = error

    if (code === 'INSUFFICIENT_STOCK') {
      return t('errors.INSUFFICIENT_STOCK', {
        product: String(params.productName),
        date: formatDate(String(params.date)),
        requested: formatUnits(Number(params.requested)),
        available: formatUnits(Number(params.available))
      })
    }
    if (code === 'VALIDATION_ERROR') {
      const field = FIELDS.find((name) => name === params.field)
      return field
        ? t('errors.VALIDATION_ERROR', {field: t(`fields.${field}`)})
        : t('errors.BAD_REQUEST')
    }
    if (code === 'BAD_RESPONSE') {
      return t('errors.BAD_RESPONSE', {status: String(error.status)})
    }
    const plain = PLAIN_CODES.find((name) => name === code)
    return plain ? t(`errors.${plain}`) : error.message
  }
}
