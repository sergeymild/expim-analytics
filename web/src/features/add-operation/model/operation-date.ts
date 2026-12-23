import {isDate, MIN_DATE, today} from '@/shared/lib/date'

export const dateError = (date: string) => {
  if (!isDate(date)) return 'date'
  if (date < MIN_DATE) return 'pastDate'
  if (date > today()) return 'futureDate'
}
