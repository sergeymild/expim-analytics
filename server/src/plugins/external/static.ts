import {existsSync} from 'node:fs'
import path from 'node:path'
import fastifyStatic from '@fastify/static'
import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'

const root = path.join(import.meta.dirname, '../../../../web/dist')

export default fp(
  async (fastify: FastifyInstance) => {
    if (existsSync(path.join(root, 'index.html'))) {
      await fastify.register(fastifyStatic, {root})
    }
  },
  {name: 'static'}
)
