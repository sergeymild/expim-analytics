import type {FastifyPluginAsyncTypebox} from '@fastify/type-provider-typebox'
import {toPage} from '../../../db/page.ts'
import {checkDate} from '../../../hooks/check-date.ts'
import {checkPeriod} from '../../../hooks/check-period.ts'
import {CreatedSchema, errorResponses} from '../../../schemas/common.ts'
import {
  SaleBodySchema,
  SalePageSchema,
  SaleQuerySchema
} from '../../../schemas/sales.ts'

const routes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        querystring: SaleQuerySchema,
        response: {200: SalePageSchema, ...errorResponses}
      },
      preHandler: checkPeriod
    },
    async (request) => {
      const {limit, offset, ...filter} = request.query
      return fastify.salesService.list(filter, toPage({limit, offset}))
    }
  )

  fastify.post(
    '/',
    {
      schema: {
        body: SaleBodySchema,
        response: {201: CreatedSchema, ...errorResponses}
      },
      preHandler: checkDate
    },
    async (request, reply) => {
      reply.code(201)
      return {id: await fastify.salesService.create(request.body)}
    }
  )
}

export default routes
