import Fastify, {type FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import app, {serverOptions} from '../src/app.ts'
import {Purchase} from '../src/entities/purchase.ts'

let server: FastifyInstance

beforeEach(async () => {
  server = Fastify(serverOptions)
  server.register(fp(app), {config: {DATABASE_PATH: ':memory:'}})
  await server.ready()
})

afterEach(() => server.close())

const get = async (url: string) => (await server.inject(url)).json()

const post = (url: string, payload: object) =>
  server.inject({method: 'POST', url, payload})

const sale = {
  date: '2026-12-08',
  productId: 1,
  marketplaceId: 'ozon',
  quantity: 1,
  unitPrice: 150000,
  commission: 0,
  logistics: 0,
  ads: 0
}

const metrics = (
  quantity: number,
  revenue: number,
  cogs: number,
  commission: number,
  logistics: number,
  ads: number,
  profit: number
) => ({
  quantity,
  revenue,
  cogs,
  commission,
  logistics,
  ads,
  expenses: commission + logistics + ads,
  profit,
  margin: profit / revenue
})

const snapshot = () =>
  Promise.all([
    get('/api/report'),
    get('/api/sales'),
    get('/api/purchases'),
    get('/api/catalog')
  ])

describe('report', () => {
  it('matches the assignment numbers', async () => {
    const report = await get('/api/report')

    expect(report.totals).toEqual(
      metrics(5, 690000, 400000, 69000, 27000, 33000, 161000)
    )
    expect(report.totals.expenses).toBe(129000)
    expect(report.totals.margin).toBeCloseTo(0.233, 3)
    expect(report.rows).toEqual([
      {
        productId: 1,
        productName: 'Product A',
        marketplaceId: 'ozon',
        marketplaceName: 'Ozon',
        ...metrics(2, 300000, 180000, 30000, 10000, 15000, 65000)
      },
      {
        productId: 1,
        productName: 'Product A',
        marketplaceId: 'wb',
        marketplaceName: 'Wildberries',
        ...metrics(1, 150000, 100000, 15000, 5000, 10000, 20000)
      },
      {
        productId: 2,
        productName: 'Product B',
        marketplaceId: 'ozon',
        marketplaceName: 'Ozon',
        ...metrics(2, 240000, 120000, 24000, 12000, 8000, 76000)
      }
    ])
    expect(report.products).toEqual([
      {
        productId: 1,
        productName: 'Product A',
        ...metrics(3, 450000, 280000, 45000, 15000, 25000, 85000)
      },
      {
        productId: 2,
        productName: 'Product B',
        ...metrics(2, 240000, 120000, 24000, 12000, 8000, 76000)
      }
    ])
    expect(report.marketplaces).toEqual([
      {
        marketplaceId: 'ozon',
        marketplaceName: 'Ozon',
        ...metrics(4, 540000, 300000, 54000, 22000, 23000, 141000)
      },
      {
        marketplaceId: 'wb',
        marketplaceName: 'Wildberries',
        ...metrics(1, 150000, 100000, 15000, 5000, 10000, 20000)
      }
    ])
    expect(report.daily).toEqual([
      {
        date: '2026-12-05',
        revenue: 300000,
        cogs: 180000,
        expenses: 55000,
        profit: 65000
      },
      {
        date: '2026-12-06',
        revenue: 150000,
        cogs: 100000,
        expenses: 30000,
        profit: 20000
      },
      {
        date: '2026-12-07',
        revenue: 240000,
        cogs: 120000,
        expenses: 44000,
        profit: 76000
      }
    ])
    expect(report.stock).toEqual({
      quantity: 4,
      value: 280000,
      items: [
        {
          productId: 2,
          productName: 'Product B',
          quantity: 3,
          value: 180000,
          batchCount: 1
        },
        {
          productId: 1,
          productName: 'Product A',
          quantity: 1,
          value: 100000,
          batchCount: 1
        }
      ]
    })
  })

  it('includes both ends of a one-day period', async () => {
    const report = await get('/api/report?from=2026-12-06&to=2026-12-06')

    expect(report.totals).toMatchObject({revenue: 150000, cogs: 100000})
    expect(report.daily).toEqual([
      {
        date: '2026-12-06',
        revenue: 150000,
        cogs: 100000,
        expenses: 30000,
        profit: 20000
      }
    ])
    expect(report.stock).toMatchObject({quantity: 6, value: 400000})
  })

  it('lists Ozon first even when the first row is Wildberries', async () => {
    await post('/api/purchases', {
      date: '2026-12-08',
      productName: 'Apple',
      quantity: 1,
      unitCost: 100
    })
    await post('/api/sales', {...sale, productId: 3, marketplaceId: 'wb'})
    const {rows, marketplaces} = await get('/api/report')

    expect(rows[0].marketplaceId).toBe('wb')
    expect(
      marketplaces.map((item: {marketplaceId: string}) => item.marketplaceId)
    ).toEqual(['ozon', 'wb'])
  })

  it('keeps the whole FIFO history under a period filter', async () => {
    const report = await get('/api/report?from=2026-12-06')

    expect(report.rows[0]).toMatchObject({
      marketplaceId: 'wb',
      cogs: 100000
    })
    expect(report.totals.revenue).toBe(390000)
  })

  it('takes stock at the end of the period', async () => {
    const report = await get('/api/report?to=2026-12-03')

    expect(report.totals).toEqual({
      quantity: 0,
      revenue: 0,
      cogs: 0,
      commission: 0,
      logistics: 0,
      ads: 0,
      expenses: 0,
      profit: 0,
      margin: null
    })
    expect(report.stock).toMatchObject({quantity: 4, value: 380000})
  })
})

describe('lists', () => {
  const ids = (items: {id: number}[]) => items.map((item) => item.id)

  it('filters sales by period', async () => {
    const {items: sales} = await get('/api/sales?from=2026-12-06&to=2026-12-06')

    expect(ids(sales)).toEqual([2])
    expect(sales[0].allocations).toEqual([
      {
        purchaseId: 2,
        purchaseDate: '2026-12-03',
        quantity: 1,
        unitCost: 100000,
        cost: 100000
      }
    ])
  })

  it('filters sales by marketplace', async () => {
    const {items} = await get('/api/sales?marketplaceId=wb')

    expect(ids(items)).toEqual([2])
  })

  it('filters purchases by a one-day period', async () => {
    const url = '/api/purchases?from=2026-12-03&to=2026-12-03'

    expect(ids((await get(url)).items)).toEqual([2])
  })

  it('shows what is left of every batch', async () => {
    const {items: purchases} = await get('/api/purchases')

    expect(
      purchases.map((item: {remaining: number}) => item.remaining)
    ).toEqual([3, 1, 0])
  })

  it('prices every batch', async () => {
    const {items: purchases} = await get('/api/purchases')

    expect(purchases.map((item: {total: number}) => item.total)).toEqual([
      300000, 300000, 80000
    ])
  })

  it('enforces foreign keys', async () => {
    const insert = server.dataSource.manager.insert(Purchase, {
      productId: 99,
      date: '2026-12-08',
      quantity: 1,
      unitCost: 100
    })

    await expect(insert).rejects.toThrow('FOREIGN KEY constraint failed')
  })

  it('answers a malformed URL in the error format', async () => {
    const response = await server.inject('/api/%zz')

    expect(response.statusCode).toBe(400)
    expect(response.json()).toEqual({
      message: 'Invalid request',
      code: 'BAD_REQUEST'
    })
  })
})

describe('operations', () => {
  it('recalculates later sales after a backdated purchase', async () => {
    const response = await post('/api/purchases', {
      date: '2026-11-30',
      productId: 1,
      quantity: 2,
      unitCost: 50000
    })
    const {items: sales} = await get('/api/sales?productId=1')

    expect(response.statusCode).toBe(201)
    expect(sales.map((item: {cogs: number}) => item.cogs)).toEqual([
      80000, 100000
    ])
  })

  it('rejects overselling and leaves the database unchanged', async () => {
    const before = await snapshot()
    const response = await post('/api/sales', {...sale, quantity: 2})

    expect(response.statusCode).toBe(409)
    expect(response.json()).toEqual({
      message:
        'Not enough stock: "Product A", sale on Dec 8, 2026 needs ' +
        '2 units, 1 available',
      code: 'INSUFFICIENT_STOCK',
      params: {
        productName: 'Product A',
        date: '2026-12-08',
        requested: 2,
        available: 1
      }
    })
    expect(await snapshot()).toEqual(before)
  })

  it('rejects a backdated sale that starves a later one', async () => {
    const before = await snapshot()
    const response = await post('/api/sales', {
      ...sale,
      date: '2026-12-04',
      quantity: 2
    })

    expect(response.statusCode).toBe(409)
    expect(response.json().message).toContain(
      'sale on Dec 6, 2026 needs 1 unit, 0 available'
    )
    expect(response.json().code).toBe('INSUFFICIENT_STOCK')
    expect(await snapshot()).toEqual(before)
  })

  it('records a sale with its cost and expenses', async () => {
    const response = await post('/api/sales', {
      ...sale,
      commission: 100,
      logistics: 200,
      ads: 300
    })
    const {
      items: [created]
    } = await get('/api/sales?from=2026-12-08')

    expect(response.statusCode).toBe(201)
    expect(created).toMatchObject({
      id: response.json().id,
      cogs: 100000,
      expenses: 600,
      profit: 49400,
      allocations: [
        {
          purchaseId: 2,
          purchaseDate: '2026-12-03',
          quantity: 1,
          unitCost: 100000,
          cost: 100000
        }
      ]
    })
  })

  it('creates a product by name once', async () => {
    const purchase = {
      date: '2026-12-08',
      productName: ' Product C ',
      quantity: 1,
      unitCost: 100
    }
    await post('/api/purchases', purchase)
    await post('/api/purchases', {...purchase, productName: 'Product C'})
    const {products} = await get('/api/catalog')
    const {items: purchases} = await get('/api/purchases?productId=3')

    expect(products).toContainEqual({id: 3, sku: 'SKU-003', name: 'Product C'})
    expect(products).toHaveLength(3)
    expect(purchases).toHaveLength(2)
  })

  const oneProduct = 'Choose a product or enter a new name, but not both'

  const dayFromToday = (offset: number) => {
    const day = new Date()
    day.setDate(day.getDate() + offset)
    const pad = (value: number) => String(value).padStart(2, '0')
    return [day.getFullYear(), day.getMonth() + 1, day.getDate()]
      .map(pad)
      .join('-')
  }

  it.each([
    ['/api/purchases', {productId: 1, quantity: 1, unitCost: 100}],
    ['/api/sales', sale]
  ])('takes today but not tomorrow in %s', async (url, body) => {
    const tomorrow = await post(url, {...body, date: dayFromToday(1)})
    const today = await post(url, {...body, date: dayFromToday(0)})

    expect(tomorrow.statusCode).toBe(400)
    expect(tomorrow.json()).toEqual({
      message: 'The date cannot be in the future',
      code: 'FUTURE_DATE'
    })
    expect(today.statusCode).toBe(201)
  })

  it('takes expenses as large as the largest sale', async () => {
    await post('/api/purchases', {
      date: '2026-12-08',
      productId: 1,
      quantity: 1_000_000,
      unitCost: 100
    })
    const response = await post('/api/sales', {
      ...sale,
      quantity: 1_000_000,
      unitPrice: 1_000_000_000,
      commission: 1_000_000_000_000_000,
      logistics: 1_000_000_000_000_000,
      ads: 1_000_000_000_000_000
    })
    const {
      items: [created]
    } = await get('/api/sales?from=2026-12-08')

    expect(response.statusCode).toBe(201)
    expect(created.expenses).toBe(3_000_000_000_000_000)
    expect(Number.isSafeInteger(created.profit)).toBe(true)
  })

  it('rejects an expense above the largest sale', async () => {
    const response = await post('/api/sales', {
      ...sale,
      ads: 1_000_000_000_000_001
    })

    expect(response.statusCode).toBe(400)
    expect(response.json()).toMatchObject({
      code: 'VALIDATION_ERROR',
      params: {field: 'ads'}
    })
  })

  it('matches a Cyrillic name despite letter case and inner spaces', async () => {
    const purchase = {date: '2026-12-08', quantity: 1, unitCost: 100}
    const name = '\u0422\u043e\u0432\u0430\u0440 \u0410'
    await post('/api/purchases', {...purchase, productName: name})
    const response = await post('/api/purchases', {
      ...purchase,
      productName: '  \u0442\u043e\u0432\u0430\u0440 \t  \u0430 '
    })
    const {products} = await get('/api/catalog')

    expect(response.json()).toEqual({id: 5, productName: name})
    expect(products).toHaveLength(3)
  })

  it('matches a name typed with composed or decomposed letters', async () => {
    const purchase = {date: '2026-12-08', quantity: 1, unitCost: 100}
    const first = await post('/api/purchases', {
      ...purchase,
      productName: 'Cafe\u0301'
    })
    const second = await post('/api/purchases', {
      ...purchase,
      productName: 'Caf\u00e9'
    })
    const {products} = await get('/api/catalog')

    expect(first.json()).toEqual({id: 4, productName: 'Caf\u00e9'})
    expect(second.json()).toEqual({id: 5, productName: 'Caf\u00e9'})
    expect(products).toHaveLength(3)
  })

  it('saves a new name with single spaces', async () => {
    const response = await post('/api/purchases', {
      date: '2026-12-08',
      productName: ' White   Kettle ',
      quantity: 1,
      unitCost: 100
    })

    expect(response.json()).toEqual({id: 4, productName: 'White Kettle'})
  })

  it('finds a product by name in any letter case', async () => {
    await post('/api/purchases', {
      date: '2026-12-08',
      productName: 'product  a',
      quantity: 1,
      unitCost: 100
    })
    const {products} = await get('/api/catalog')
    const {items: purchases} = await get('/api/purchases?productId=1')

    expect(products).toHaveLength(2)
    expect(purchases).toHaveLength(3)
  })

  it.each([
    [
      {productId: 1, productName: 'Product A'},
      400,
      {message: oneProduct, code: 'VALIDATION_ERROR'}
    ],
    [{}, 400, {message: oneProduct, code: 'VALIDATION_ERROR'}],
    [
      {productId: 99},
      404,
      {message: 'Product not found', code: 'PRODUCT_NOT_FOUND'}
    ]
  ])('checks the product of a purchase %o', async (product, status, body) => {
    const response = await post('/api/purchases', {
      date: '2026-12-08',
      quantity: 1,
      unitCost: 100,
      ...product
    })

    expect(response.statusCode).toBe(status)
    expect(response.json()).toEqual(body)
  })

  it.each([
    [{productId: 99}, 'PRODUCT_NOT_FOUND', 'Product not found'],
    [{marketplaceId: 'ebay'}, 'MARKETPLACE_NOT_FOUND', 'Marketplace not found']
  ])('answers 404 for an unknown %o', async (change, code, message) => {
    const response = await post('/api/sales', {...sale, ...change})

    expect(response.statusCode).toBe(404)
    expect(response.json()).toEqual({message, code})
  })

  it.each([
    [{date: '2026-02-30'}, 'date', 'Date: enter a real date'],
    [
      {quantity: 0},
      'quantity',
      'Quantity: enter a whole number from 1 to 1,000,000'
    ],
    [
      {quantity: 1.5},
      'quantity',
      'Quantity: enter a whole number from 1 to 1,000,000'
    ],
    [
      {commission: null},
      'commission',
      'Commission: enter an amount from 0 to 10,000,000,000,000 ₽, up to two decimals'
    ],
    [{date: undefined}, 'date', 'Date: this field is required']
  ])('rejects %o', async (change, field, message) => {
    const response = await post('/api/sales', {...sale, ...change})

    expect(response.statusCode).toBe(400)
    expect(response.json()).toEqual({
      message,
      code: 'VALIDATION_ERROR',
      params: {field}
    })
  })

  it.each(['report', 'sales', 'purchases'])(
    'rejects a reversed period in %s',
    async (name) => {
      const response = await server.inject(
        `/api/${name}?from=2026-12-07&to=2026-12-05`
      )

      expect(response.statusCode).toBe(400)
      expect(response.json()).toEqual({
        message: 'The start of the period cannot be after its end',
        code: 'INVALID_PERIOD'
      })
    }
  )
})
