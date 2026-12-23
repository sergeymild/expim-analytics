import Fastify, {type FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import app, {serverOptions} from '../src/app.ts'
import {Expense} from '../src/entities/expense.ts'
import {FifoAllocation} from '../src/entities/fifo-allocation.ts'
import {Marketplace} from '../src/entities/marketplace.ts'
import {Purchase} from '../src/entities/purchase.ts'
import {Sale} from '../src/entities/sale.ts'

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

const purchase = {date: '2026-12-08', productId: 1, quantity: 1, unitCost: 100}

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

const operations = [
  ['/api/purchases', purchase],
  ['/api/sales', sale]
] as const

describe('operation dates', () => {
  it.each(operations)('start in 2000 in %s', async (url, body) => {
    const early = await post(url, {...body, date: '1999-12-31'})

    expect(early.statusCode).toBe(400)
    expect(early.json()).toEqual({
      message: 'Date: the earliest allowed date is 2000-01-01',
      code: 'VALIDATION_ERROR',
      params: {field: 'date'}
    })
  })

  it('accepts the first allowed day', async () => {
    const response = await post('/api/purchases', {
      ...purchase,
      date: '2000-01-01'
    })

    expect(response.statusCode).toBe(201)
  })
})

describe('request shape', () => {
  it.each(operations)('rejects an unknown field in %s', async (url, body) => {
    const before = await get(url)
    const response = await post(url, {...body, note: 'x'})

    expect(response.statusCode).toBe(400)
    expect(response.json()).toEqual({
      message: 'Invalid request',
      code: 'VALIDATION_ERROR'
    })
    expect(await get(url)).toEqual(before)
  })

  it.each(operations)('keeps body types strict in %s', async (url, body) => {
    const response = await post(url, {...body, quantity: '1'})

    expect(response.statusCode).toBe(400)
    expect(response.json()).toMatchObject({params: {field: 'quantity'}})
  })

  it.each(operations)('answers 415 to plain text in %s', async (url, body) => {
    const response = await server.inject({
      method: 'POST',
      url,
      headers: {'content-type': 'text/plain'},
      payload: JSON.stringify(body)
    })

    expect(response.statusCode).toBe(415)
    expect(response.json()).toEqual({
      message: 'Invalid request',
      code: 'BAD_REQUEST'
    })
  })

  it.each([
    '/api/sales?productId=',
    '/api/sales?productId=0',
    '/api/sales?productId=abc',
    '/api/sales?productId=1&productId=2',
    '/api/purchases?productId=',
    '/api/stock?productId=',
    '/api/sales?limit=',
    '/api/sales?offset='
  ])('rejects %s', async (url) => {
    const response = await server.inject(url)

    expect(response.statusCode).toBe(400)
    expect(response.json()).toMatchObject({code: 'VALIDATION_ERROR'})
  })

  it('reads numbers from the query', async () => {
    const page = await get('/api/sales?productId=1&limit=1&offset=1')

    expect(page.count).toBe(2)
    expect(page.items.map((item: {id: number}) => item.id)).toEqual([1])
  })
})

describe('product names', () => {
  it.each([
    'Product\u200bA',
    '\ufeffProduct C',
    'Product\u0000C',
    'Product\u0085C',
    '\u200b'
  ])('rejects %j', async (productName) => {
    const response = await post('/api/purchases', {
      ...purchase,
      productId: undefined,
      productName
    })
    const {products} = await get('/api/catalog')

    expect(response.statusCode).toBe(400)
    expect(response.json()).toEqual({
      message: 'Product name: remove invisible or control characters',
      code: 'VALIDATION_ERROR',
      params: {field: 'productName'}
    })
    expect(products).toHaveLength(2)
  })

  it('keeps the first spelling', async () => {
    const named = {...purchase, productId: undefined}
    await post('/api/purchases', {...named, productName: 'White Kettle'})
    const second = await post('/api/purchases', {
      ...named,
      productName: 'WHITE kettle'
    })

    expect(second.json()).toEqual({id: 5, productName: 'White Kettle'})
  })

  it('are unique in any letter case in the database', async () => {
    const insert = server.dataSource.query(
      "INSERT INTO products (sku, name, normalized_name) VALUES ('X', 'PRODUCT A', 'product a')"
    )

    await expect(insert).rejects.toThrow('UNIQUE constraint failed')
  })
})

describe('reference values', () => {
  it('takes a new marketplace as a new row', async () => {
    await server.dataSource.manager.insert(Marketplace, {
      id: 'ym',
      name: 'Yandex Market'
    })
    const response = await post('/api/sales', {...sale, marketplaceId: 'ym'})

    expect(response.statusCode).toBe(201)
  })

  it('refuses an unknown expense type', async () => {
    const insert = server.dataSource.manager.insert(Expense, {
      saleId: 1,
      type: 'storage' as Expense['type'],
      amount: 1
    })

    await expect(insert).rejects.toThrow('CHECK constraint failed')
  })
})

describe('a purchase that leaves stock short', () => {
  it('is rolled back with the allocations intact', async () => {
    const {manager} = server.dataSource
    await manager.insert(Sale, {
      productId: 1,
      marketplaceId: 'wb',
      date: '2026-12-09',
      quantity: 100,
      unitPrice: 1
    })
    const state = async () => ({
      purchases: await manager.find(Purchase),
      allocations: await manager.find(FifoAllocation)
    })
    const before = await state()
    const response = await post('/api/purchases', {
      ...purchase,
      date: '2026-11-01'
    })

    expect(response.statusCode).toBe(409)
    expect(response.json()).toMatchObject({code: 'INSUFFICIENT_STOCK'})
    expect(await state()).toEqual(before)
  })
})
