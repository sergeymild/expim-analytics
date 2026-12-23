import {describe, expect, it} from 'vitest'
import {addDays} from '@/shared/lib/date'
import {groupDays} from './group-days'

const day = (date: string, amount = 1) => ({
  date,
  revenue: amount * 10,
  cogs: amount * 4,
  expenses: amount * 2,
  profit: amount * 4
})

const range = (from: string, count: number) =>
  Array.from({length: count}, (_, index) => day(addDays(from, index)))

describe('groupDays', () => {
  it('keeps an empty list', () => {
    expect(groupDays([])).toEqual({unit: 'day', bars: []})
  })

  it('keeps days for a span of 31 days', () => {
    const days = range('2025-12-15', 31)
    expect(groupDays(days)).toEqual({unit: 'day', bars: days})
  })

  it('groups a span of 32 days into weeks from Monday', () => {
    const {unit, bars} = groupDays(range('2025-12-15', 32))
    expect(unit).toBe('week')
    expect(bars.map((bar) => bar.date)).toEqual([
      '2025-12-15',
      '2025-12-22',
      '2025-12-29',
      '2026-01-05',
      '2026-01-12'
    ])
  })

  it('sums a week that crosses the year', () => {
    const {bars} = groupDays([
      day('2025-11-01'),
      day('2025-12-31', 2),
      day('2026-01-04', -5),
      day('2026-01-05', 7)
    ])
    expect(bars).toEqual([
      day('2025-10-27'),
      day('2025-12-29', -3),
      day('2026-01-05', 7)
    ])
  })

  it('keeps weeks while they fit into 31 bars', () => {
    const days = [day('2026-01-05'), day('2026-08-09')]
    expect(groupDays(days).unit).toBe('week')
  })

  it('groups into months past 31 weeks, apart across years', () => {
    const {unit, bars} = groupDays([
      day('2025-12-01'),
      day('2025-12-31', 2),
      day('2026-01-01', 3),
      day('2026-12-31', 4)
    ])
    expect(unit).toBe('month')
    expect(bars).toEqual([
      day('2025-12-01', 3),
      day('2026-01-01', 3),
      day('2026-12-01', 4)
    ])
  })
})
