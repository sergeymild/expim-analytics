import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {In, type EntityManager} from 'typeorm'
import type {Page} from '../../../db/page.ts'
import {withinPeriod, type Period} from '../../../db/within-period.ts'
import {EXPENSE_TYPES, Expense} from '../../../entities/expense.ts'
import {FifoAllocation} from '../../../entities/fifo-allocation.ts'
import type {Amounts} from '../../../domain/metrics.ts'
import {SaleMetrics} from '../../../entities/sale-metrics.ts'
import {Sale} from '../../../entities/sale.ts'

declare module 'fastify' {
  interface FastifyInstance {
    salesRepository: SalesRepository
  }
}

export interface NewSale {
  productId: number
  marketplaceId: string
  date: string
  quantity: number
  unitPrice: number
  commission: number
  logistics: number
  ads: number
}

export interface SaleFilter extends Period {
  productId?: number
  marketplaceId?: string
}

function saleWhere(filter: SaleFilter) {
  return {
    ...withinPeriod(filter),
    ...(filter.productId !== undefined && {productId: filter.productId}),
    ...(filter.marketplaceId !== undefined && {
      marketplaceId: filter.marketplaceId
    })
  }
}

const AMOUNTS = [
  'quantity',
  'revenue',
  'cogs',
  'commission',
  'logistics',
  'ads'
]

function amountsOf(manager: EntityManager, filter: SaleFilter) {
  const query = manager
    .createQueryBuilder(SaleMetrics, 'sale')
    .select([])
    .where(saleWhere(filter))
  for (const column of AMOUNTS) {
    query.addSelect(`COALESCE(SUM(sale.${column}), 0)`, column)
  }
  return query
}

export class SalesRepository {
  async insert(manager: EntityManager, sale: NewSale) {
    const {id} = await manager.save(Sale, {
      productId: sale.productId,
      marketplaceId: sale.marketplaceId,
      date: sale.date,
      quantity: sale.quantity,
      unitPrice: sale.unitPrice
    })
    await manager.insert(
      Expense,
      EXPENSE_TYPES.map((type) => ({saleId: id, type, amount: sale[type]}))
    )
    return id
  }

  page(manager: EntityManager, filter: SaleFilter, {limit, offset}: Page) {
    return manager
      .createQueryBuilder(SaleMetrics, 'sale')
      .innerJoinAndSelect('sale.product', 'product')
      .innerJoinAndSelect('sale.marketplace', 'marketplace')
      .where(saleWhere(filter))
      .orderBy('sale.date', 'DESC')
      .addOrderBy('sale.id', 'DESC')
      .limit(limit)
      .offset(offset)
      .getMany()
  }

  async totals(manager: EntityManager, filter: SaleFilter) {
    const totals = await amountsOf(manager, filter)
      .addSelect('COUNT(*)', 'count')
      .getRawOne<Amounts & {count: number}>()
    return totals!
  }

  daily(manager: EntityManager, period: Period) {
    return amountsOf(manager, period)
      .addSelect('sale.date', 'date')
      .groupBy('sale.date')
      .orderBy('sale.date', 'ASC')
      .getRawMany<Amounts & {date: string}>()
  }

  allocations(manager: EntityManager, saleIds: number[]) {
    return manager.find(FifoAllocation, {
      where: {saleId: In(saleIds)},
      relations: {purchase: true},
      order: {purchase: {date: 'ASC', id: 'ASC'}}
    })
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('salesRepository', new SalesRepository())
  },
  {name: 'sales-repository'}
)
