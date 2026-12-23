import path from 'node:path'
import autoload from '@fastify/autoload'
import type {
  FastifyError,
  FastifyInstance,
  FastifyReply,
  FastifyServerOptions
} from 'fastify'
import {ApiError} from './errors/api-error.ts'
import {validationError} from './errors/validation-message.ts'
import type {Config} from './plugins/external/env.ts'
import {validatorCompiler} from './schemas/validator-compiler.ts'

const badRequest = {
  message: 'Invalid request',
  code: 'BAD_REQUEST' as const
}

export const serverOptions = {
  frameworkErrors(error, request, reply) {
    ;(reply as FastifyReply).code(error.statusCode ?? 400).send(badRequest)
  }
} satisfies FastifyServerOptions

export default async function app(
  fastify: FastifyInstance,
  opts: {config?: Partial<Config>}
) {
  fastify.removeContentTypeParser('text/plain')
  fastify.setValidatorCompiler(validatorCompiler(fastify))

  fastify.setErrorHandler((error: FastifyError, request, reply) => {
    const status = error.statusCode ?? 500
    reply.code(status)
    if (status >= 500) {
      request.log.error(error)
      return {message: 'Internal server error', code: 'INTERNAL_ERROR'}
    }
    if (error.validation) {
      return validationError(error.validation[0])
    }
    if (error instanceof ApiError) {
      const {message, code, params} = error
      return {message, code, params}
    }
    return badRequest
  })

  fastify.setNotFoundHandler((request, reply) => {
    const [pathname] = request.url.split('?')
    const isApi = pathname === '/api' || pathname.startsWith('/api/')
    const isPage =
      request.method === 'GET' &&
      !isApi &&
      !!request.headers.accept?.includes('text/html')
    if (isPage && reply.sendFile) {
      return reply.sendFile('index.html')
    }
    reply.code(404)
    return {message: 'Not found', code: 'NOT_FOUND'}
  })

  await fastify.register(autoload, {
    dir: path.join(import.meta.dirname, 'plugins/external'),
    options: {...opts}
  })

  fastify.register(autoload, {
    dir: path.join(import.meta.dirname, 'plugins/app')
  })

  fastify.register(autoload, {
    dir: path.join(import.meta.dirname, 'routes')
  })
}
