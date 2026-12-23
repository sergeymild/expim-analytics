import AjvCompiler from '@fastify/ajv-compiler'
import type {FastifyInstance, FastifySchemaCompiler} from 'fastify'

export function validatorCompiler(
  fastify: FastifyInstance
): FastifySchemaCompiler<unknown> {
  const createCompiler = AjvCompiler()
  const compilerWith = (coerceTypes: boolean) =>
    createCompiler(fastify.getSchemas() as Record<string, object>, {
      customOptions: {coerceTypes, removeAdditional: false}
    })
  const strict = compilerWith(false)
  const coercing = compilerWith(true)
  return (route) =>
    (route.httpPart === 'body' ? strict : coercing)(route as never)
}
