import {useSearchParams} from 'react-router'
import type {Period} from '@/shared/api'
import {addDays, isDate, today} from '@/shared/lib/date'

export const PRESETS = ['all', 'month', 'week', 'custom'] as const

export type Preset = (typeof PRESETS)[number]

const customPeriod = (params: URLSearchParams): Period => {
  const from = params.get('from')
  const to = params.get('to')
  const period = {
    from: isDate(from) ? from : undefined,
    to: isDate(to) ? to : undefined
  }
  if (period.from && period.to && period.from > period.to) {
    return {from: period.to, to: period.from}
  }
  return period
}

const resolvePeriod = (preset: Preset, params: URLSearchParams): Period => {
  const now = today()
  if (preset === 'month') return {from: `${now.slice(0, 8)}01`, to: now}
  if (preset === 'week') return {from: addDays(now, -6), to: now}
  if (preset === 'custom') return customPeriod(params)
  return {}
}

export const usePeriod = () => {
  const [params, setParams] = useSearchParams()
  const preset = PRESETS.find((item) => item === params.get('period')) ?? 'all'
  const period = resolvePeriod(preset, params)

  const update = (next: Preset, dates: Period, replace: boolean) =>
    setParams(
      (current) => {
        const search = new URLSearchParams(current)
        search.delete('period')
        search.delete('from')
        search.delete('to')
        if (next !== 'all') search.set('period', next)
        if (next === 'custom' && dates.from) search.set('from', dates.from)
        if (next === 'custom' && dates.to) search.set('to', dates.to)
        return search
      },
      {replace, preventScrollReset: true}
    )

  return {
    preset,
    period,
    selectPreset: (next: Preset) => update(next, period, false),
    selectDates: (dates: Period) => update('custom', dates, true)
  }
}
