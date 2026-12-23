import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {Page} from '../../../db/page.ts'
import {rebuildAllocations} from '../../../db/rebuild-allocations.ts'
import {ApiError} from '../../../errors/api-error.ts'
import {toMetrics} from '../../../domain/metrics.ts'
import type {NewSale, SaleFilter} from './sales-repository.ts'

declare module 'fastify' {
  interface FastifyInstance {
    salesService: SalesService
  }
}

class SalesService {
  fastify: FastifyInstance

  constructor(fastify: FastifyInstance) {
    this.fastify = fastify
  }

  create(sale: NewSale) {
    const {write, catalogRepository, salesRepository} = this.fastify
    return write(async (manager) => {
      if (!(await catalogRepository.product(manager, sale.productId))) {
        throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found')
      }
      if (!(await catalogRepository.marketplace(manager, sale.marketplaceId))) {
        throw new ApiError(
          404,
          'MARKETPLACE_NOT_FOUND',
          'Marketplace not found'
        )
      }
      const id = await salesRepository.insert(manager, sale)
      await rebuildAllocations(manager, sale.productId, sale.date)
      return id
    })
  }

  list(filter: SaleFilter, page: Page) {
    const {read, salesRepository} = this.fastify
    return read(async (manager) => {
      const sales = await salesRepository.page(manager, filter, page)
      const allocations = Map.groupBy(
        await salesRepository.allocations(
          manager,
          sales.map((sale) => sale.id)
        ),
        (allocation) => allocation.saleId
      )
      const {count, ...amounts} = await salesRepository.totals(manager, filter)
      return {
        items: sales.map((sale) => ({
          id: sale.id,
          date: sale.date,
          productId: sale.productId,
          productName: sale.product!.name,
          marketplaceId: sale.marketplaceId,
          marketplaceName: sale.marketplace!.name,
          unitPrice: sale.unitPrice,
          ...toMetrics(sale),
          allocations: allocations.get(sale.id)!.map((allocation) => ({
            purchaseId: allocation.purchaseId,
            purchaseDate: allocation.purchase!.date,
            quantity: allocation.quantity,
            unitCost: allocation.unitCost,
            cost: allocation.quantity * allocation.unitCost
          }))
        })),
        count,
        totals: toMetrics(amounts)
      }
    })
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('salesService', new SalesService(fastify))
  },
  {
    name: 'sales-service',
    dependencies: ['typeorm', 'catalog-repository', 'sales-repository']
  }
)
