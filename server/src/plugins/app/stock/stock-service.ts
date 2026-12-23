import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {ApiError} from '../../../errors/api-error.ts'

declare module 'fastify' {
  interface FastifyInstance {
    stockService: StockService
  }
}

class StockService {
  fastify: FastifyInstance

  constructor(fastify: FastifyInstance) {
    this.fastify = fastify
  }

  batches(productId: number, to?: string) {
    const {read, catalogRepository, stockRepository} = this.fastify
    return read(async (manager) => {
      if (!(await catalogRepository.product(manager, productId))) {
        throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found')
      }
      const batches = await stockRepository.batches(manager, productId, to)
      return batches.map((batch) => ({
        purchaseId: batch.id,
        date: batch.date,
        quantity: batch.quantity,
        remaining: batch.remaining,
        unitCost: batch.unitCost,
        value: batch.remaining * batch.unitCost
      }))
    })
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('stockService', new StockService(fastify))
  },
  {
    name: 'stock-service',
    dependencies: ['typeorm', 'catalog-repository', 'stock-repository']
  }
)
