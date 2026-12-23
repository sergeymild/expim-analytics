import {describe, expect, it} from 'vitest'
import {checkSale, emptySale, saleAmount, saleCommission} from './sale-draft'

const draft = {
  ...emptySale(),
  date: '2026-12-01',
  marketplaceId: 'ozon',
  product: '1',
  quantity: '3',
  unitPrice: '1500'
}

describe('saleCommission', () => {
  it('is 10% of the total in the current language', () => {
    const sale = {...draft, quantity: '1', unitPrice: '1005'}

    expect(saleCommission(sale, 'en')).toBe('100.50')
    expect(saleCommission(sale, 'ru')).toBe('100,50')
  })

  it('keeps a typed value', () => {
    expect(saleCommission({...draft, commission: '7'}, 'en')).toBe('7')
    expect(saleCommission({...draft, commission: ''}, 'en')).toBe('')
  })

  it('is empty without a valid total', () => {
    expect(saleCommission({...draft, quantity: ''}, 'en')).toBe('')
    expect(saleCommission({...draft, unitPrice: ''}, 'en')).toBe('')
    expect(saleAmount({...draft, quantity: '1000001'}, 'en')).toBeNull()
    expect(saleAmount({...draft, unitPrice: '10000000.01'}, 'en')).toBeNull()
  })

  it('accepts the largest prefilled value', () => {
    const sale = {...draft, quantity: '100000', unitPrice: '1000000'}

    expect(saleCommission(sale, 'en')).toBe('10000000000')
    expect(checkSale(sale, 'en').sale?.commission).toBe(1_000_000_000_000)
  })

  it('accepts the commission of the largest sale', () => {
    const sale = {...draft, quantity: '1000000', unitPrice: '10000000'}

    expect(checkSale(sale, 'en').sale?.commission).toBe(100_000_000_000_000)
  })
})

describe('checkSale', () => {
  it('takes dates from 2000 on', () => {
    expect(checkSale({...draft, date: '2000-01-01'}, 'en').errors).toEqual({})
    expect(checkSale({...draft, date: '1999-12-31'}, 'en')).toEqual({
      errors: {date: 'pastDate'}
    })
  })

  it('sends kopecks with the commission and empty expenses as zero', () => {
    const checked = checkSale(draft, 'en')

    expect(checked.errors).toEqual({})
    expect(checked.sale).toEqual({
      date: '2026-12-01',
      marketplaceId: 'ozon',
      productId: 1,
      quantity: 3,
      unitPrice: 150000,
      commission: 45000,
      logistics: 0,
      ads: 0
    })
  })

  it('takes expenses at the server maximum', () => {
    const max = '10,000,000,000,000'
    const checked = checkSale(
      {...draft, commission: max, logistics: max, ads: max},
      'en'
    )

    expect(checked.sale).toMatchObject({
      commission: 1_000_000_000_000_000,
      logistics: 1_000_000_000_000_000,
      ads: 1_000_000_000_000_000
    })
  })

  it('rejects values above the limits', () => {
    const above = '10000000000000.01'
    const checked = checkSale(
      {
        ...draft,
        quantity: '1000001',
        unitPrice: '10000000.01',
        commission: above,
        logistics: above,
        ads: above
      },
      'en'
    )

    expect(checked.errors).toEqual({
      quantity: 'maxQuantity',
      unitPrice: 'maxPrice',
      commission: 'maxExpense',
      logistics: 'maxExpense',
      ads: 'maxExpense'
    })
    expect(checked.sale).toBeUndefined()
  })

  it('asks for what is missing or unreadable', () => {
    const checked = checkSale(
      {...emptySale(), date: '', logistics: 'x', ads: 'x', commission: 'x'},
      'en'
    )

    expect(checked.errors).toEqual({
      date: 'date',
      marketplaceId: 'marketplace',
      product: 'product',
      quantity: 'quantity',
      unitPrice: 'money',
      commission: 'money',
      logistics: 'money',
      ads: 'money'
    })
  })
})
