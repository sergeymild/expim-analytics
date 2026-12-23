import {describe, expect, it} from 'vitest'
import {FORMATS} from './format'

const {formatMoneyShort, formatRoubles} = FORMATS.en

describe('formatMonth', () => {
  it('ends at the year', () => {
    expect(FORMATS.ru.formatMonth('2025-12-01')).toMatch(/ 2025$/)
    expect(FORMATS.en.formatMonth('2026-01-01')).toBe('Jan 2026')
  })
})

describe('formatMoneyShort', () => {
  it('keeps kopecks below 100,000 roubles', () => {
    expect(formatMoneyShort(9_999_999)).toBe('99,999.99\u00a0₽')
    expect(formatMoneyShort(-9_999_999)).toBe('\u221299,999.99\u00a0₽')
  })

  it('drops kopecks from 100,000 roubles', () => {
    expect(formatMoneyShort(10_000_000)).toBe('100,000\u00a0₽')
    expect(formatMoneyShort(13_531_587_026)).toBe('135,315,870\u00a0₽')
    expect(formatMoneyShort(-13_531_587_026)).toBe('\u2212135,315,870\u00a0₽')
  })
})

describe('moneyColumn', () => {
  it('keeps every amount exact below 100,000 roubles', () => {
    const money = FORMATS.en.moneyColumn([9_999_999, -9_999_999, 150])
    expect(money.format(9_999_999)).toBe('99,999.99\u00a0₽')
    expect(money.format(150)).toBe('1.50\u00a0₽')
    expect(money.isLoss(-1)).toBe(true)
    expect(money.isLoss(0)).toBe(false)
  })

  it('shows whole roubles when any amount reaches 100,000 roubles', () => {
    const money = FORMATS.en.moneyColumn([150, -10_000_000])
    expect(money.format(150)).toBe('2\u00a0₽')
    expect(money.format(-10_000_000)).toBe('\u2212100,000\u00a0₽')
  })

  it('marks no loss on an amount that shows as zero', () => {
    const money = FORMATS.en.moneyColumn([10_000_000])
    expect(money.format(-49)).toBe('0\u00a0₽')
    expect(money.isLoss(-49)).toBe(false)
    expect(money.format(-50)).toBe('\u22121\u00a0₽')
    expect(money.isLoss(-50)).toBe(true)
  })
})

describe('formatRoubles', () => {
  it('always shows whole roubles', () => {
    expect(formatRoubles(5_715_561)).toBe('57,156\u00a0₽')
    expect(formatRoubles(-5_715_561)).toBe('\u221257,156\u00a0₽')
    expect(formatRoubles(-30)).toBe('0\u00a0₽')
  })
})
