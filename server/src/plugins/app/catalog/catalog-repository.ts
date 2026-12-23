import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {EntityManager} from 'typeorm'
import {productKey} from '../../../domain/product-name.ts'
import {Marketplace} from '../../../entities/marketplace.ts'
import {Product} from '../../../entities/product.ts'

declare module 'fastify' {
  interface FastifyInstance {
    catalogRepository: CatalogRepository
  }
}

export class CatalogRepository {
  products(manager: EntityManager) {
    return manager.find(Product, {order: {name: 'ASC'}})
  }

  marketplaces(manager: EntityManager) {
    return manager.find(Marketplace, {order: {id: 'ASC'}})
  }

  product(manager: EntityManager, id: number) {
    return manager.findOneBy(Product, {id})
  }

  marketplace(manager: EntityManager, id: string) {
    return manager.findOneBy(Marketplace, {id})
  }

  productByName(manager: EntityManager, name: string) {
    return manager.findOneBy(Product, {normalizedName: productKey(name)})
  }

  async createProduct(manager: EntityManager, name: string) {
    const lastId = (await manager.maximum(Product, 'id')) ?? 0
    const sku = `SKU-${String(lastId + 1).padStart(3, '0')}`
    const {id} = await manager.save(Product, {
      sku,
      name,
      normalizedName: productKey(name)
    })
    return id
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('catalogRepository', new CatalogRepository())
  },
  {name: 'catalog-repository'}
)
