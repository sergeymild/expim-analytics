import type {FastifyRequest} from 'fastify'
import {ApiError} from '../errors/api-error.ts'

export async function checkPeriod(request: FastifyRequest) {
  const {from, to} = request.query as {from?: string; to?: string}
  if (from && to && from > to) {
    throw new ApiError(
      400,
      'INVALID_PERIOD',
      'The start of the period cannot be after its end'
    )
  }
}
