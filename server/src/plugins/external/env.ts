import env from '@fastify/env'
import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {DEFAULT_DATABASE_PATH} from '../../db/data-source.ts'

export interface Config {
  PORT: number
  HOST: string
  DATABASE_PATH: string
}

declare module 'fastify' {
  interface FastifyInstance {
    config: Config
  }
}

const schema = {
  type: 'object',
  properties: {
    PORT: {
      type: 'integer',
      default: 4310
    },
    HOST: {
      type: 'string',
      default: '127.0.0.1'
    },
    DATABASE_PATH: {
      type: 'string',
      minLength: 1,
      default: DEFAULT_DATABASE_PATH
    }
  }
}

export default fp(
  async (fastify: FastifyInstance, opts: {config?: Partial<Config>}) => {
    await fastify.register(env, {
      schema,
      dotenv: true,
      data: [process.env, {...opts.config}]
    })
  },
  {name: 'env'}
)
