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

const saleOf = (quantity: number) => ({
  date: '2026-12-08',
  productId: 2,
  marketplaceId: 'ozon',
  quantity,
  unitPrice: 120000,
  commission: 0,
  logistics: 0,
  ads: 0
})

const create = (quantity: number) =>
  server.salesService.create(saleOf(quantity))

const quantities = async () => {
  const {items} = await get('/api/sales?productId=2')
  return items.map((item: {quantity: number}) => item.quantity)
}

describe('operations started in the same tick', () => {
  it('sell no more than the stock', async () => {
    const results = await Promise.allSettled([1, 1, 1, 1, 1].map(create))
    const report = await get('/api/report')

    expect(results.map((result) => result.status)).toEqual([
      'fulfilled',
      'fulfilled',
      'fulfilled',
      'rejected',
      'rejected'
    ])
    expect(await quantities()).toEqual([1, 1, 1, 2])
    expect(report.totals).toMatchObject({quantity: 8, cogs: 580000})
    expect(report.stock).toMatchObject({quantity: 1, value: 100000})
  })

  it('keep a successful sale next to a rejected one', async () => {
    const [rejected, saved] = await Promise.allSettled([100, 1].map(create))

    expect(rejected).toMatchObject({
      status: 'rejected',
      reason: {code: 'INSUFFICIENT_STOCK'}
    })
    expect(saved.status).toBe('fulfilled')
    expect(await quantities()).toEqual([1, 2])
  })

  it('never report a sale without its cost', async () => {
    const report = () => server.reportService.build({})
    const [, first, , second, , third] = await Promise.all([
      create(1),
      report(),
      create(1),
      report(),
      create(1),
      report()
    ])

    expect([first, second, third].map(({totals}) => totals)).toMatchObject([
      {quantity: 6, cogs: 460000},
      {quantity: 7, cogs: 520000},
      {quantity: 8, cogs: 580000}
    ])
  })
})
