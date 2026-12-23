import {describe, expect, it} from 'vitest'
import {parseQuantity, parseRoubles, toRoublesText} from './number-input'

describe('parseRoubles in English', () => {
  it.each([
    ['0', 0],
    ['1500', 150000],
    ['0500', 50000],
    [' 1500 ', 150000],
    ['1,500', 150000],
    ['12,500', 1250000],
    ['1,234,567.89', 123456789],
    ['1.5', 150],
    ['1.05', 105],
    ['0.50', 50],
    ['10,000,000,000,000', 1_000_000_000_000_000],
    ['99999999999999999999', Number.MAX_SAFE_INTEGER]
  ])('reads %j', (text, kopecks) => {
    expect(parseRoubles(text, 'en')).toBe(kopecks)
  })

  it.each([
    '',
    '  ',
    'abc',
    '12a',
    'a12',
    '-5',
    '1.',
    '.5',
    '1.234',
    '12,50',
    '1,5000',
    '1234,567',
    '0,500',
    '01,500',
    '1 500',
    '1\u00a0500',
    '1\u202f500'
  ])('rejects %j', (text) => {
    expect(parseRoubles(text, 'en')).toBeNull()
  })
})

describe('parseRoubles in Russian', () => {
  it.each([
    ['0', 0],
    ['1500', 150000],
    ['0500', 50000],
    ['1 500', 150000],
    ['12 500', 1250000],
    ['1\u00a0500', 150000],
    ['1\u202f500', 150000],
    ['1 234 567,89', 123456789],
    ['12,50', 1250],
    ['12.5', 1250],
    ['0,50', 50],
    ['10 000 000 000 000', 1_000_000_000_000_000]
  ])('reads %j', (text, kopecks) => {
    expect(parseRoubles(text, 'ru')).toBe(kopecks)
  })

  it.each([
    '',
    'abc',
    '12a',
    'a12',
    '1,500',
    '1.500',
    '1,500.50',
    '0 500',
    '01 500',
    '1  500',
    '1 50',
    '1234 567',
    '1 5000'
  ])('rejects %j', (text) => {
    expect(parseRoubles(text, 'ru')).toBeNull()
  })
})

describe('parseQuantity', () => {
  it.each([
    ['en', '5', 5],
    ['en', ' 1,000 ', 1000],
    ['en', '12,000', 12000],
    ['en', '1,000,000', 1000000],
    ['en', '10000000000', 10000000000],
    ['en', '99999999999999999999', Number.MAX_SAFE_INTEGER],
    ['ru', '5', 5],
    ['ru', '1 000', 1000],
    ['ru', '12 000', 12000],
    ['ru', '1\u00a0000\u202f000', 1000000]
  ] as const)('reads in %s %j', (language, text, quantity) => {
    expect(parseQuantity(text, language)).toBe(quantity)
  })

  it.each([
    ['en', ''],
    ['en', '0'],
    ['en', 'abc'],
    ['en', '12a'],
    ['en', 'a12'],
    ['en', '1.5'],
    ['en', '0,500'],
    ['en', '1 000'],
    ['ru', ''],
    ['ru', '0'],
    ['ru', '1,000'],
    ['ru', '0 500'],
    ['ru', '1,5']
  ] as const)('rejects in %s %j', (language, text) => {
    expect(parseQuantity(text, language)).toBeNull()
  })
})

describe('toRoublesText', () => {
  it.each([
    ['en', 150000, '1500'],
    ['en', 150050, '1500.50'],
    ['en', 5, '0.05'],
    ['ru', 150050, '1500,50'],
    ['ru', 1_000_000_000_000_000, '10000000000000']
  ] as const)('writes in %s %d', (language, kopecks, text) => {
    expect(toRoublesText(kopecks, language)).toBe(text)
  })
})
