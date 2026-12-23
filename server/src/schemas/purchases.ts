import {Type, type Static} from 'typebox'
import {
  DateSchema,
  IdSchema,
  MoneySchema,
  PageProperties,
  PeriodProperties,
  QuantitySchema
} from './common.ts'

export const PurchaseBodySchema = Type.Object(
  {
    date: DateSchema,
    productId: Type.Optional(IdSchema),
    productName: Type.Optional(Type.String({pattern: '\\S', maxLength: 200})),
    quantity: QuantitySchema,
    unitCost: MoneySchema
  },
  {additionalProperties: false}
)

export const PurchaseCreatedSchema = Type.Object({
  id: Type.Integer(),
  productName: Type.String()
})

export const PurchaseQuerySchema = Type.Object({
  ...PeriodProperties,
  ...PageProperties,
  productId: Type.Optional(IdSchema)
})

export const PurchaseRowSchema = Type.Object({
  id: Type.Integer(),
  date: Type.String(),
  productId: Type.Integer(),
  productName: Type.String(),
  quantity: Type.Integer(),
  unitCost: Type.Integer(),
  total: Type.Integer(),
  remaining: Type.Integer()
})

export const PurchasePageSchema = Type.Object({
  items: Type.Array(PurchaseRowSchema),
  count: Type.Integer()
})

export type PurchaseBody = Static<typeof PurchaseBodySchema>
