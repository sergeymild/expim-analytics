import type {FastifyPluginAsyncTypebox} from '@fastify/type-provider-typebox'
import {CatalogSchema} from '../../../schemas/catalog.ts'
import {errorResponses} from '../../../schemas/common.ts'

const routes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get(
    '/',
    {schema: {response: {200: CatalogSchema, ...errorResponses}}},
    async () =>
      fastify.read(async (manager) => ({
        products: await fastify.catalogRepository.products(manager),
        marketplaces: await fastify.catalogRepository.marketplaces(manager)
      }))
  )
}

export default routes
