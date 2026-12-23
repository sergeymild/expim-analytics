import {Type} from 'typebox'
import {DateSchema, IdSchema} from './common.ts'

export const StockQuerySchema = Type.Object({
  productId: IdSchema,
  to: Type.Optional(DateSchema)
})

export const BatchSchema = Type.Object({
  purchaseId: Type.Integer(),
  date: Type.String(),
  quantity: Type.Integer(),
  remaining: Type.Integer(),
  unitCost: Type.Integer(),
  value: Type.Integer()
})
