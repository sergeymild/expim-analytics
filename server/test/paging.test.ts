import Fastify, {type FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import app, {serverOptions} from '../src/app.ts'

let server: FastifyInstance

beforeEach(async () => {
  server = Fastify(serverOptions)
  server.register(fp(app), {config: {DATABASE_PATH: ':memory:'}})
  await server.ready()
})

afterEach(() => server.close())

const get = async (url: string) => (await server.inject(url)).json()

const ids = (items: {id: number}[]) => items.map((item) => item.id)

const sell = (date: string, productId: number, quantity: number) =>
  server.salesService.create({
    date,
    productId,
    marketplaceId: 'wb',
    quantity,
    unitPrice: 1000,
    commission: 1,
    logistics: 2,
    ads: 3
  })

describe('sales pages', () => {
  it('returns newest first with totals of every match', async () => {
    await sell('2026-12-07', 2, 1)
    const first = await get('/api/sales?limit=2')
    const second = await get('/api/sales?limit=2&offset=2')

    expect(ids(first.items)).toEqual([4, 3])
    expect(ids(second.items)).toEqual([2, 1])
    expect(first.count).toBe(4)
    expect(first.totals).toEqual(second.totals)
    expect(first.totals).toEqual({
      quantity: 6,
      revenue: 691000,
      cogs: 460000,
      commission: 69001,
      logistics: 27002,
      ads: 33003,
      expenses: 129006,
      profit: 101994,
      margin: 101994 / 691000
    })
    expect(second.items[1].allocations).toEqual([
      {
        purchaseId: 1,
        purchaseDate: '2026-12-01',
        quantity: 1,
        unitCost: 80000,
        cost: 80000
      },
      {
        purchaseId: 2,
        purchaseDate: '2026-12-03',
        quantity: 1,
        unitCost: 100000,
        cost: 100000
      }
    ])
  })

  it('totals only the filtered sales', async () => {
    const page = await get('/api/sales?marketplaceId=ozon&limit=1')

    expect(ids(page.items)).toEqual([3])
    expect(page.count).toBe(2)
    expect(page.totals).toMatchObject({quantity: 4, revenue: 540000})
  })

  it('answers an empty page past the end and with no matches', async () => {
    const past = await get('/api/sales?offset=3')
    const none = await get('/api/sales?from=2027-01-01')

    expect(past).toMatchObject({items: [], count: 3})
    expect(none).toEqual({
      items: [],
      count: 0,
      totals: {
        quantity: 0,
        revenue: 0,
        cogs: 0,
        commission: 0,
        logistics: 0,
        ads: 0,
        expenses: 0,
        profit: 0,
        margin: null
      }
    })
  })

  it('holds 50 items unless asked for up to 200', async () => {
    await server.purchasesService.create({
      date: '2026-12-08',
      productId: 2,
      quantity: 60,
      unitCost: 1
    })
    for (let index = 0; index < 50; index++) {
      await sell('2026-12-08', 2, 1)
    }

    expect((await get('/api/sales')).items).toHaveLength(50)
    expect((await get('/api/sales?limit=200')).items).toHaveLength(53)
  })
})

describe('purchase pages', () => {
  it('returns newest first with what is left of the page', async () => {
    const page = await get('/api/purchases?limit=1&offset=1')

    expect(page).toEqual({
      items: [
        {
          id: 2,
          date: '2026-12-03',
          productId: 1,
          productName: 'Product A',
          quantity: 3,
          unitCost: 100000,
          total: 300000,
          remaining: 1
        }
      ],
      count: 3
    })
  })

  it('counts only the filtered purchases', async () => {
    const page = await get('/api/purchases?productId=1&limit=1')

    expect(ids(page.items)).toEqual([2])
    expect(page.count).toBe(2)
  })

  it.each(['limit=0', 'limit=201', 'limit=1.5', 'offset=-1', 'limit=abc'])(
    'rejects %s',
    async (query) => {
      for (const name of ['sales', 'purchases']) {
        const response = await server.inject(`/api/${name}?${query}`)

        expect(response.statusCode).toBe(400)
        expect(response.json()).toMatchObject({code: 'VALIDATION_ERROR'})
      }
    }
  )
})

describe('operations entered backdated', () => {
  it('are listed by their date, not by entry order', async () => {
    await server.purchasesService.create({
      date: '2026-11-30',
      productId: 1,
      quantity: 1,
      unitCost: 500
    })
    await sell('2026-12-04', 2, 1)
    const purchases = await get('/api/purchases')
    const sales = await get('/api/sales')

    expect(ids(purchases.items)).toEqual([3, 2, 1, 4])
    expect(ids(sales.items)).toEqual([3, 2, 1, 4])
    expect(
      sales.items[2].allocations.map(
        (item: {purchaseId: number}) => item.purchaseId
      )
    ).toEqual([4, 1])
  })
})

describe('report aggregation', () => {
  it('adds up the sales of one day', async () => {
    await sell('2026-12-07', 2, 1)
    const {daily} = await get('/api/report?from=2026-12-07')

    expect(daily).toEqual([
      {
        date: '2026-12-07',
        revenue: 241000,
        cogs: 180000,
        expenses: 44006,
        profit: 16994
      }
    ])
  })

  it('counts stock without the sales after the period', async () => {
    await sell('2026-12-08', 2, 3)
    const {stock} = await get('/api/report?to=2026-12-05')

    expect(stock.items).toEqual([
      {
        productId: 2,
        productName: 'Product B',
        quantity: 5,
        value: 300000,
        batchCount: 1
      },
      {
        productId: 1,
        productName: 'Product A',
        quantity: 2,
        value: 200000,
        batchCount: 1
      }
    ])
    expect(stock).toMatchObject({quantity: 7, value: 500000})
  })

  it('leaves out a batch sold to the end', async () => {
    await sell('2026-12-08', 2, 3)
    const {stock} = await get('/api/report')

    expect(
      stock.items.map((item: {productId: number}) => item.productId)
    ).toEqual([1])
  })
})
