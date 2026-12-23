import Fastify, {type FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import app, {serverOptions} from '../src/app.ts'
import {allocate, type Allocation} from '../src/domain/fifo.ts'
import {FifoAllocation} from '../src/entities/fifo-allocation.ts'
import {Purchase} from '../src/entities/purchase.ts'
import {Sale} from '../src/entities/sale.ts'
import {ApiError} from '../src/errors/api-error.ts'

let server: FastifyInstance

beforeEach(async () => {
  server = Fastify(serverOptions)
  server.register(fp(app), {config: {DATABASE_PATH: ':memory:'}})
  await server.ready()
})

afterEach(() => server.close())

const productId = 1

const generator = (seed: number) => {
  let state = seed
  return (max: number) => {
    state = (state * 48271) % 2147483647
    return state % max
  }
}

const sorted = (allocations: Allocation[]) =>
  allocations
    .map(({saleId, purchaseId, quantity, unitCost}) => ({
      saleId,
      purchaseId,
      quantity,
      unitCost
    }))
    .sort((a, b) => a.saleId - b.saleId || a.purchaseId - b.purchaseId)

const history = async () => {
  const {manager} = server.dataSource
  return {
    batches: await manager.findBy(Purchase, {productId}),
    sales: await manager.findBy(Sale, {productId}),
    stored: sorted(await manager.findBy(FifoAllocation, {sale: {productId}}))
  }
}

const sale = (date: string, quantity: number) => ({
  date,
  productId,
  marketplaceId: 'ozon',
  quantity,
  unitPrice: 1000,
  commission: 0,
  logistics: 0,
  ads: 0
})

describe('incremental FIFO', () => {
  it.each([1, 2, 3, 4, 5])(
    'matches a calculation over the whole history, seed %i',
    async (seed) => {
      const random = generator(seed * 7919)
      let rejected = 0

      for (let step = 0; step < 80; step++) {
        const date = `2026-11-${String(1 + random(28)).padStart(2, '0')}`
        const quantity = 1 + random(6)
        const before = await history()
        if (random(2)) {
          await server.purchasesService.create({
            date,
            productId,
            quantity,
            unitCost: random(1000)
          })
        } else {
          const expected = allocate(before.batches, [
            ...before.sales,
            {id: Number.MAX_SAFE_INTEGER, date, quantity}
          ])
          const error = await server.salesService
            .create(sale(date, quantity))
            .then(
              () => undefined,
              (reason: ApiError) => reason
            )
          if ('shortage' in expected) {
            const {saleId, ...shortage} = expected.shortage
            expect(error?.params).toMatchObject(shortage)
            expect(await history()).toEqual(before)
            rejected += 1
          } else {
            expect(error).toBeUndefined()
          }
        }
        const after = await history()
        const full = allocate(after.batches, after.sales)

        expect('allocations' in full && sorted(full.allocations)).toEqual(
          after.stored
        )
      }
      expect(rejected).toBeGreaterThan(0)
    }
  )

  it('recalculates more allocations than fit into one insert', async () => {
    const {manager} = server.dataSource
    await server.purchasesService.create({
      date: '2026-12-08',
      productId,
      quantity: 2000,
      unitCost: 5
    })
    await manager.insert(
      Sale,
      Array.from({length: 1500}, () => ({
        date: '2026-12-09',
        productId,
        marketplaceId: 'wb',
        quantity: 1,
        unitPrice: 10
      }))
    )
    await server.salesService.create(sale('2026-12-08', 1))
    const {batches, sales, stored} = await history()
    const full = allocate(batches, sales)

    expect(stored.length).toBeGreaterThan(1500)
    expect('allocations' in full && sorted(full.allocations)).toEqual(stored)
  })
})
