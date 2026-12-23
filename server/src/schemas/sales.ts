import {Type} from 'typebox'
import {
  DateSchema,
  ExpenseSchema,
  IdSchema,
  MetricsProperties,
  MoneySchema,
  PageProperties,
  PeriodProperties,
  QuantitySchema
} from './common.ts'

export const SaleBodySchema = Type.Object(
  {
    date: DateSchema,
    productId: IdSchema,
    marketplaceId: Type.String(),
    quantity: QuantitySchema,
    unitPrice: MoneySchema,
    commission: ExpenseSchema,
    logistics: ExpenseSchema,
    ads: ExpenseSchema
  },
  {additionalProperties: false}
)

export const SaleQuerySchema = Type.Object({
  ...PeriodProperties,
  ...PageProperties,
  productId: Type.Optional(IdSchema),
  marketplaceId: Type.Optional(Type.String())
})

export const SaleSchema = Type.Object({
  id: Type.Integer(),
  date: Type.String(),
  productId: Type.Integer(),
  productName: Type.String(),
  marketplaceId: Type.String(),
  marketplaceName: Type.String(),
  unitPrice: Type.Integer(),
  ...MetricsProperties,
  allocations: Type.Array(
    Type.Object({
      purchaseId: Type.Integer(),
      purchaseDate: Type.String(),
      quantity: Type.Integer(),
      unitCost: Type.Integer(),
      cost: Type.Integer()
    })
  )
})

export const SalePageSchema = Type.Object({
  items: Type.Array(SaleSchema),
  count: Type.Integer(),
  totals: Type.Object(MetricsProperties)
})
