import {useLocale} from '@/shared/i18n'
import {MIN_DATE} from '@/shared/lib/date'
import type {FormError} from '../model/form-error'
import {LIMITS} from '../model/limits'

export const useFormErrorText = () => {
  const {t, formatMoney, formatDate} = useLocale()

  return (error?: FormError) => {
    if (!error) return
    if (error === 'maxPrice' || error === 'maxExpense') {
      return t(`validation.${error}`, {amount: formatMoney(LIMITS[error])})
    }
    if (error === 'maxQuantity' || error === 'maxName') {
      return t(`validation.${error}`, {max: LIMITS[error]})
    }
    if (error === 'pastDate') {
      return t('validation.pastDate', {date: formatDate(MIN_DATE)})
    }
    return t(`validation.${error}`)
  }
}
