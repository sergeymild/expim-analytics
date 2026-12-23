import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {EntityManager} from 'typeorm'
import {
  purchaseBalances,
  remainingOf,
  type PurchaseBalance
} from '../../../db/purchase-balances.ts'
import {withinPeriod} from '../../../db/within-period.ts'

declare module 'fastify' {
  interface FastifyInstance {
    stockRepository: StockRepository
  }
}

export interface ProductStock {
  productId: number
  productName: string
  quantity: number
  value: number
  batchCount: number
}

function inStock(manager: EntityManager, to?: string, productId?: number) {
  return purchaseBalances(manager, to)
    .where({
      ...withinPeriod({to}),
      ...(productId !== undefined && {productId})
    })
    .andWhere(`${remainingOf(manager, to)} > 0`)
}

export class StockRepository {
  byProduct(manager: EntityManager, to?: string) {
    const batches = inStock(manager, to)
    return manager
      .createQueryBuilder()
      .select('batch.productId', 'productId')
      .addSelect('batch.productName', 'productName')
      .addSelect('SUM(batch.remaining)', 'quantity')
      .addSelect('SUM(batch.remaining * batch.unitCost)', 'value')
      .addSelect('COUNT(*)', 'batchCount')
      .from(`(${batches.getQuery()})`, 'batch')
      .setParameters(batches.getParameters())
      .groupBy('batch.productId')
      .orderBy('value', 'DESC')
      .addOrderBy('batch.productName', 'ASC')
      .getRawMany<ProductStock>()
  }

  batches(manager: EntityManager, productId: number, to?: string) {
    return inStock(manager, to, productId)
      .orderBy('purchase.date', 'ASC')
      .addOrderBy('purchase.id', 'ASC')
      .getRawMany<PurchaseBalance>()
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('stockRepository', new StockRepository())
  },
  {name: 'stock-repository'}
)
