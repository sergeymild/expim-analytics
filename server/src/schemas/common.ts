import {Type} from 'typebox'
import {ERROR_CODES} from '../errors/api-error.ts'

export const MIN_DATE = '2000-01-01'
export const MAX_LIMIT = 200
export const MAX_QUANTITY = 1_000_000
export const MAX_MONEY = 1_000_000_000

export const DateSchema = Type.String({format: 'date'})
export const IdSchema = Type.Integer({minimum: 1})
export const QuantitySchema = Type.Integer({
  minimum: 1,
  maximum: MAX_QUANTITY
})
export const MAX_EXPENSE = MAX_QUANTITY * MAX_MONEY

export const MoneySchema = Type.Integer({minimum: 0, maximum: MAX_MONEY})
export const ExpenseSchema = Type.Integer({minimum: 0, maximum: MAX_EXPENSE})

export const PageProperties = {
  limit: Type.Optional(Type.Integer({minimum: 1, maximum: MAX_LIMIT})),
  offset: Type.Optional(
    Type.Integer({minimum: 0, maximum: Number.MAX_SAFE_INTEGER})
  )
}

export const PeriodProperties = {
  from: Type.Optional(DateSchema),
  to: Type.Optional(DateSchema)
}

export const MetricsProperties = {
  quantity: Type.Integer(),
  revenue: Type.Integer(),
  cogs: Type.Integer(),
  commission: Type.Integer(),
  logistics: Type.Integer(),
  ads: Type.Integer(),
  expenses: Type.Integer(),
  profit: Type.Integer(),
  margin: Type.Union([Type.Number(), Type.Null()])
}

export const CreatedSchema = Type.Object({id: Type.Integer()})

export const ErrorSchema = Type.Object({
  message: Type.String(),
  code: Type.Enum([...ERROR_CODES]),
  params: Type.Optional(
    Type.Record(Type.String(), Type.Union([Type.String(), Type.Integer()]))
  )
})

export const errorResponses = {
  '4xx': ErrorSchema,
  500: ErrorSchema
}
