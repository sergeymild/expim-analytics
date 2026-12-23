import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'

export default fp(
  async (fastify: FastifyInstance) => {
    await fastify.register(swagger, {
      openapi: {
        info: {
          title: 'EXPIM analytics API',
          description: 'All amounts are in kopecks',
          version: '1.0.0'
        }
      }
    })
    await fastify.register(swaggerUi, {routePrefix: '/docs'})
  },
  {name: 'swagger'}
)
