import type {EntityManager} from 'typeorm'
import {FifoAllocation} from '../entities/fifo-allocation.ts'
import {Purchase} from '../entities/purchase.ts'

export interface PurchaseBalance {
  id: number
  productId: number
  productName: string
  date: string
  quantity: number
  unitCost: number
  remaining: number
}

export function remainingOf(manager: EntityManager, soldBy?: string) {
  const sold = manager
    .createQueryBuilder(FifoAllocation, 'allocation')
    .select('COALESCE(SUM(allocation.quantity), 0)')
    .where('allocation.purchaseId = purchase.id')
  if (soldBy) {
    sold.innerJoin('allocation.sale', 'sale').andWhere('sale.date <= :soldBy')
  }
  return `purchase.quantity - (${sold.getQuery()})`
}

export function purchaseBalances(manager: EntityManager, soldBy?: string) {
  return manager
    .createQueryBuilder(Purchase, 'purchase')
    .innerJoin('purchase.product', 'product')
    .select('purchase.id', 'id')
    .addSelect('purchase.productId', 'productId')
    .addSelect('product.name', 'productName')
    .addSelect('purchase.date', 'date')
    .addSelect('purchase.quantity', 'quantity')
    .addSelect('purchase.unitCost', 'unitCost')
    .addSelect(remainingOf(manager, soldBy), 'remaining')
    .setParameters({soldBy})
}
