import type {FastifyRequest} from 'fastify'
import {ApiError} from '../errors/api-error.ts'
import {MIN_DATE} from '../schemas/common.ts'

export async function checkDate(request: FastifyRequest) {
  const {date} = request.body as {date: string}
  if (date < MIN_DATE) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      `Date: the earliest allowed date is ${MIN_DATE}`,
      {field: 'date'}
    )
  }
  const today = new Date().toLocaleDateString('sv-SE')
  if (date > today) {
    throw new ApiError(400, 'FUTURE_DATE', 'The date cannot be in the future')
  }
}
