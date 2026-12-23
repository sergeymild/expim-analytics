import {MoreThanOrEqual, type EntityManager} from 'typeorm'
import {allocate} from '../domain/fifo.ts'
import {FifoAllocation} from '../entities/fifo-allocation.ts'
import {Product} from '../entities/product.ts'
import {Sale} from '../entities/sale.ts'
import {insufficientStock} from '../errors/insufficient-stock.ts'
import {
  purchaseBalances,
  remainingOf,
  type PurchaseBalance
} from './purchase-balances.ts'

const CHUNK_SIZE = 1000

export async function rebuildAllocations(
  manager: EntityManager,
  productId: number,
  from = ''
) {
  const sales = await manager.findBy(Sale, {
    productId,
    date: MoreThanOrEqual(from)
  })
  const salesToRebuild = manager
    .createQueryBuilder(Sale, 'sale')
    .select('sale.id')
    .where('sale.productId = :productId AND sale.date >= :from')
  await manager
    .createQueryBuilder()
    .delete()
    .from(FifoAllocation)
    .where(`saleId IN (${salesToRebuild.getQuery()})`, {productId, from})
    .execute()
  const batches = await purchaseBalances(manager)
    .where('purchase.productId = :productId', {productId})
    .andWhere(`${remainingOf(manager)} > 0`)
    .getRawMany<PurchaseBalance>()
  const result = allocate(
    batches.map((batch) => ({...batch, quantity: batch.remaining})),
    sales
  )
  if ('shortage' in result) {
    const {name} = await manager.findOneByOrFail(Product, {id: productId})
    throw insufficientStock(name, result.shortage)
  }
  for (let start = 0; start < result.allocations.length; start += CHUNK_SIZE) {
    await manager
      .createQueryBuilder()
      .insert()
      .into(FifoAllocation)
      .values(result.allocations.slice(start, start + CHUNK_SIZE))
      .updateEntity(false)
      .execute()
  }
}
