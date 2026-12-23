import type {FastifyPluginAsyncTypebox} from '@fastify/type-provider-typebox'
import {Type} from 'typebox'
import {errorResponses} from '../../../schemas/common.ts'
import {BatchSchema, StockQuerySchema} from '../../../schemas/stock.ts'

const routes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        querystring: StockQuerySchema,
        response: {200: Type.Array(BatchSchema), ...errorResponses}
      }
    },
    async (request) => {
      const {productId, to} = request.query
      return fastify.stockService.batches(productId, to)
    }
  )
}

export default routes
