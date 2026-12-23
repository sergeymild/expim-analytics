import {Type} from 'typebox'
import {MetricsProperties, PeriodProperties} from './common.ts'

const productProperties = {
  productId: Type.Integer(),
  productName: Type.String()
}

const marketplaceProperties = {
  marketplaceId: Type.String(),
  marketplaceName: Type.String()
}

export const ReportQuerySchema = Type.Object(PeriodProperties)

export const ReportSchema = Type.Object({
  totals: Type.Object(MetricsProperties),
  products: Type.Array(
    Type.Object({...productProperties, ...MetricsProperties})
  ),
  marketplaces: Type.Array(
    Type.Object({...marketplaceProperties, ...MetricsProperties})
  ),
  rows: Type.Array(
    Type.Object({
      ...productProperties,
      ...marketplaceProperties,
      ...MetricsProperties
    })
  ),
  daily: Type.Array(
    Type.Object({
      date: Type.String(),
      revenue: Type.Integer(),
      cogs: Type.Integer(),
      expenses: Type.Integer(),
      profit: Type.Integer()
    })
  ),
  stock: Type.Object({
    quantity: Type.Integer(),
    value: Type.Integer(),
    items: Type.Array(
      Type.Object({
        ...productProperties,
        quantity: Type.Integer(),
        value: Type.Integer(),
        batchCount: Type.Integer()
      })
    )
  })
})
