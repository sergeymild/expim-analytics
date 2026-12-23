import {Type} from 'typebox'

export const CatalogSchema = Type.Object({
  products: Type.Array(
    Type.Object({
      id: Type.Integer(),
      sku: Type.String(),
      name: Type.String()
    })
  ),
  marketplaces: Type.Array(
    Type.Object({id: Type.String(), name: Type.String()})
  )
})
