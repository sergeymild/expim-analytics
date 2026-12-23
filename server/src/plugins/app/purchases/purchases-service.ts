import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {EntityManager} from 'typeorm'
import type {Page} from '../../../db/page.ts'
import {rebuildAllocations} from '../../../db/rebuild-allocations.ts'
import {
  cleanProductName,
  hasHiddenCharacters
} from '../../../domain/product-name.ts'
import {ApiError} from '../../../errors/api-error.ts'
import type {PurchaseBody} from '../../../schemas/purchases.ts'
import type {PurchaseFilter} from './purchases-repository.ts'

declare module 'fastify' {
  interface FastifyInstance {
    purchasesService: PurchasesService
  }
}

class PurchasesService {
  fastify: FastifyInstance

  constructor(fastify: FastifyInstance) {
    this.fastify = fastify
  }

  create(body: PurchaseBody) {
    const {write, catalogRepository, purchasesRepository} = this.fastify
    return write(async (manager) => {
      const productId = await this.productId(manager, body)
      const id = await purchasesRepository.insert(manager, {
        productId,
        date: body.date,
        quantity: body.quantity,
        unitCost: body.unitCost
      })
      await rebuildAllocations(manager, productId, body.date)
      const product = await catalogRepository.product(manager, productId)
      return {id, productName: product!.name}
    })
  }

  async productId(manager: EntityManager, body: PurchaseBody) {
    const {catalogRepository} = this.fastify
    if (body.productName && hasHiddenCharacters(body.productName)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Product name: remove invisible or control characters',
        {field: 'productName'}
      )
    }
    const name =
      body.productName === undefined
        ? undefined
        : cleanProductName(body.productName)
    if ((body.productId === undefined) === (name === undefined)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Choose a product or enter a new name, but not both'
      )
    }
    if (name !== undefined) {
      const product = await catalogRepository.productByName(manager, name)
      return product?.id ?? catalogRepository.createProduct(manager, name)
    }
    if (!(await catalogRepository.product(manager, body.productId!))) {
      throw new ApiError(404, 'PRODUCT_NOT_FOUND', 'Product not found')
    }
    return body.productId!
  }

  list(filter: PurchaseFilter, page: Page) {
    const {read, purchasesRepository} = this.fastify
    return read(async (manager) => {
      const purchases = await purchasesRepository.page(manager, filter, page)
      return {
        items: purchases.map((purchase) => ({
          ...purchase,
          total: purchase.quantity * purchase.unitCost
        })),
        count: await purchasesRepository.count(manager, filter)
      }
    })
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('purchasesService', new PurchasesService(fastify))
  },
  {
    name: 'purchases-service',
    dependencies: ['typeorm', 'catalog-repository', 'purchases-repository']
  }
)
