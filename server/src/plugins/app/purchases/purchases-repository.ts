import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {EntityManager} from 'typeorm'
import type {Page} from '../../../db/page.ts'
import {
  purchaseBalances,
  type PurchaseBalance
} from '../../../db/purchase-balances.ts'
import {withinPeriod, type Period} from '../../../db/within-period.ts'
import {Purchase} from '../../../entities/purchase.ts'

declare module 'fastify' {
  interface FastifyInstance {
    purchasesRepository: PurchasesRepository
  }
}

export interface NewPurchase {
  productId: number
  date: string
  quantity: number
  unitCost: number
}

export interface PurchaseFilter extends Period {
  productId?: number
}

function purchaseWhere(filter: PurchaseFilter) {
  return {
    ...withinPeriod(filter),
    ...(filter.productId !== undefined && {productId: filter.productId})
  }
}

export class PurchasesRepository {
  async insert(manager: EntityManager, purchase: NewPurchase) {
    const {id} = await manager.save(Purchase, {...purchase})
    return id
  }

  page(manager: EntityManager, filter: PurchaseFilter, {limit, offset}: Page) {
    return purchaseBalances(manager)
      .where(purchaseWhere(filter))
      .orderBy('purchase.date', 'DESC')
      .addOrderBy('purchase.id', 'DESC')
      .limit(limit)
      .offset(offset)
      .getRawMany<PurchaseBalance>()
  }

  count(manager: EntityManager, filter: PurchaseFilter) {
    return manager.countBy(Purchase, purchaseWhere(filter))
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('purchasesRepository', new PurchasesRepository())
  },
  {name: 'purchases-repository'}
)
