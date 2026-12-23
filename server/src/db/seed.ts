import type {EntityManager} from 'typeorm'
import {productKey} from '../domain/product-name.ts'
import {EXPENSE_TYPES, Expense} from '../entities/expense.ts'
import {Marketplace} from '../entities/marketplace.ts'
import {Product} from '../entities/product.ts'
import {Purchase} from '../entities/purchase.ts'
import {Sale} from '../entities/sale.ts'
import {rebuildAllocations} from './rebuild-allocations.ts'

export async function seed(manager: EntityManager) {
  if ((await manager.count(Product)) > 0) {
    return
  }
  await manager.insert(Marketplace, [
    {id: 'ozon', name: 'Ozon'},
    {id: 'wb', name: 'Wildberries'}
  ])
  const [a, b] = [1, 2]
  for (const [id, sku, name] of [
    [a, 'SKU-001', 'Product A'],
    [b, 'SKU-002', 'Product B']
  ] as const) {
    await manager.insert(Product, {
      id,
      sku,
      name,
      normalizedName: productKey(name)
    })
  }
  for (const [productId, date, quantity, unitCost] of [
    [a, '2026-12-01', 1, 80000],
    [a, '2026-12-03', 3, 100000],
    [b, '2026-12-04', 5, 60000]
  ] as const) {
    await manager.insert(Purchase, {productId, date, quantity, unitCost})
  }
  for (const [
    id,
    date,
    marketplaceId,
    productId,
    quantity,
    unitPrice,
    ...expenses
  ] of [
    [1, '2026-12-05', 'ozon', a, 2, 150000, 30000, 10000, 15000],
    [2, '2026-12-06', 'wb', a, 1, 150000, 15000, 5000, 10000],
    [3, '2026-12-07', 'ozon', b, 2, 120000, 24000, 12000, 8000]
  ] as const) {
    await manager.insert(Sale, {
      id,
      date,
      marketplaceId,
      productId,
      quantity,
      unitPrice
    })
    await manager.insert(
      Expense,
      EXPENSE_TYPES.map((type, index) => ({
        saleId: id,
        type,
        amount: expenses[index]
      }))
    )
  }
  await rebuildAllocations(manager, a)
  await rebuildAllocations(manager, b)
}
