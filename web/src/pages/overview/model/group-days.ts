import type {DayMetrics} from '@/shared/api'
import {addDays} from '@/shared/lib/date'

const MAX_BARS = 31

export type ChartUnit = 'day' | 'week' | 'month'

const weekStart = (date: string) =>
  addDays(date, -((new Date(date).getUTCDay() + 6) % 7))

const monthStart = (date: string) => `${date.slice(0, 7)}-01`

const chartUnit = (days: DayMetrics[]): ChartUnit => {
  if (days.length === 0) return 'day'
  const first = days[0].date
  const last = days[days.length - 1].date
  if (addDays(first, MAX_BARS) > last) return 'day'
  if (addDays(weekStart(first), MAX_BARS * 7) > last) return 'week'
  return 'month'
}

export const groupDays = (days: DayMetrics[]) => {
  const unit = chartUnit(days)
  if (unit === 'day') return {unit, bars: days}

  const start = unit === 'week' ? weekStart : monthStart
  const bars = new Map<string, DayMetrics>()
  for (const day of days) {
    const date = start(day.date)
    const bar = bars.get(date)
    bars.set(date, {
      date,
      revenue: (bar?.revenue ?? 0) + day.revenue,
      cogs: (bar?.cogs ?? 0) + day.cogs,
      expenses: (bar?.expenses ?? 0) + day.expenses,
      profit: (bar?.profit ?? 0) + day.profit
    })
  }
  return {unit, bars: [...bars.values()]}
}
