import {describe, expect, it} from 'vitest'
import {checkPurchase, emptyPurchase, NEW_PRODUCT} from './purchase-draft'

const draft = {
  ...emptyPurchase(),
  date: '2026-12-01',
  product: '1',
  quantity: '2',
  unitCost: '100'
}

describe('checkPurchase', () => {
  it('takes dates from 2000 on', () => {
    expect(checkPurchase({...draft, date: '2000-01-01'}, 'en').errors).toEqual(
      {}
    )
    expect(checkPurchase({...draft, date: '1999-12-31'}, 'en')).toEqual({
      errors: {date: 'pastDate'}
    })
  })

  it('takes values at the limits', () => {
    const checked = checkPurchase(
      {
        ...draft,
        product: NEW_PRODUCT,
        productName: ` ${'a'.repeat(200)} `,
        quantity: '1,000,000',
        unitCost: '10,000,000'
      },
      'en'
    )

    expect(checked.errors).toEqual({})
    expect(checked.purchase).toEqual({
      date: '2026-12-01',
      productName: 'a'.repeat(200),
      quantity: 1_000_000,
      unitCost: 1_000_000_000
    })
  })

  it('rejects values above the limits', () => {
    const checked = checkPurchase(
      {
        ...draft,
        product: NEW_PRODUCT,
        productName: 'a'.repeat(201),
        quantity: '1000001',
        unitCost: '10000000,01'
      },
      'ru'
    )

    expect(checked.errors).toEqual({
      productName: 'maxName',
      quantity: 'maxQuantity',
      unitCost: 'maxPrice'
    })
    expect(checked.purchase).toBeUndefined()
  })

  it('counts characters, not UTF-16 units, in a name', () => {
    const productName = '\u{1f600}'.repeat(200)
    const checked = checkPurchase(
      {...draft, product: NEW_PRODUCT, productName},
      'en'
    )

    expect(checked.errors).toEqual({})
  })

  it('asks for what is missing', () => {
    const checked = checkPurchase(
      {
        ...emptyPurchase(),
        date: '',
        product: NEW_PRODUCT,
        productName: '  '
      },
      'en'
    )

    expect(checked.errors).toEqual({
      date: 'date',
      productName: 'productName',
      quantity: 'quantity',
      unitCost: 'money'
    })
  })

  it('sends the chosen product', () => {
    expect(checkPurchase(draft, 'en').purchase).toEqual({
      date: '2026-12-01',
      productId: 1,
      quantity: 2,
      unitCost: 10000
    })
  })
})
