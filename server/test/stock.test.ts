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

const buy = (date: string, quantity: number, unitCost: number) =>
  server.purchasesService.create({date, productId: 1, quantity, unitCost})

const batch = (
  purchaseId: number,
  date: string,
  quantity: number,
  remaining: number,
  unitCost: number
) => ({
  purchaseId,
  date,
  quantity,
  remaining,
  unitCost,
  value: remaining * unitCost
})

describe('GET /api/stock', () => {
  it('lists the batches that still have stock', async () => {
    expect(await get('/api/stock?productId=1')).toEqual([
      batch(2, '2026-12-03', 3, 1, 100000)
    ])
    expect(await get('/api/stock?productId=2')).toEqual([
      batch(3, '2026-12-04', 5, 3, 60000)
    ])
  })

  it('orders batches by date and then by entry', async () => {
    await buy('2026-12-09', 1, 10)
    await buy('2026-12-08', 2, 20)
    await buy('2026-12-08', 3, 30)

    expect(
      (await get('/api/stock?productId=1')).map(
        (item: {purchaseId: number}) => item.purchaseId
      )
    ).toEqual([2, 5, 6, 4])
  })

  it('counts only what happened by the end of the period', async () => {
    expect(await get('/api/stock?productId=1&to=2026-12-05')).toEqual([
      batch(2, '2026-12-03', 3, 2, 100000)
    ])
    expect(await get('/api/stock?productId=1&to=2026-12-01')).toEqual([
      batch(1, '2026-12-01', 1, 1, 80000)
    ])
  })

  it('sums the batches of a product in the report', async () => {
    await buy('2026-12-08', 2, 500)
    const {stock} = await get('/api/report')

    expect(stock).toEqual({
      quantity: 6,
      value: 281000,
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
          quantity: 3,
          value: 101000,
          batchCount: 2
        }
      ]
    })
  })

  it('lists the products of the report by value and then by name', async () => {
    await server.purchasesService.create({
      date: '2026-12-08',
      productName: 'Apple',
      quantity: 1,
      unitCost: 100000
    })
    const {stock} = await get('/api/report')

    expect(
      stock.items.map((item: {productName: string}) => item.productName)
    ).toEqual(['Product B', 'Apple', 'Product A'])
  })

  it('answers 404 for an unknown product', async () => {
    const response = await server.inject('/api/stock?productId=99')

    expect(response.statusCode).toBe(404)
    expect(response.json()).toEqual({
      message: 'Product not found',
      code: 'PRODUCT_NOT_FOUND'
    })
  })

  it.each([
    ['', 'Product: this field is required'],
    ['?productId=0', 'Product: choose a product from the list']
  ])('rejects the query "%s"', async (query, message) => {
    const response = await server.inject(`/api/stock${query}`)

    expect(response.statusCode).toBe(400)
    expect(response.json()).toEqual({
      message,
      code: 'VALIDATION_ERROR',
      params: {field: 'productId'}
    })
  })
})
