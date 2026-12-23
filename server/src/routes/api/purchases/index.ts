import type {FastifyPluginAsyncTypebox} from '@fastify/type-provider-typebox'
import {toPage} from '../../../db/page.ts'
import {checkDate} from '../../../hooks/check-date.ts'
import {checkPeriod} from '../../../hooks/check-period.ts'
import {
  PurchaseBodySchema,
  PurchaseCreatedSchema,
  PurchasePageSchema,
  PurchaseQuerySchema
} from '../../../schemas/purchases.ts'
import {errorResponses} from '../../../schemas/common.ts'

const routes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        querystring: PurchaseQuerySchema,
        response: {200: PurchasePageSchema, ...errorResponses}
      },
      preHandler: checkPeriod
    },
    async (request) => {
      const {limit, offset, ...filter} = request.query
      return fastify.purchasesService.list(filter, toPage({limit, offset}))
    }
  )

  fastify.post(
    '/',
    {
      schema: {
        body: PurchaseBodySchema,
        response: {201: PurchaseCreatedSchema, ...errorResponses}
      },
      preHandler: checkDate
    },
    async (request, reply) => {
      reply.code(201)
      return fastify.purchasesService.create(request.body)
    }
  )
}

export default routes
