import type {FastifyPluginAsyncTypebox} from '@fastify/type-provider-typebox'
import {checkPeriod} from '../../../hooks/check-period.ts'
import {ReportQuerySchema, ReportSchema} from '../../../schemas/report.ts'
import {errorResponses} from '../../../schemas/common.ts'

const routes: FastifyPluginAsyncTypebox = async (fastify) => {
  fastify.get(
    '/',
    {
      schema: {
        querystring: ReportQuerySchema,
        response: {200: ReportSchema, ...errorResponses}
      },
      preHandler: checkPeriod
    },
    async (request) => fastify.reportService.build(request.query)
  )
}

export default routes
