export interface Batch {
  id: number
  date: string
  quantity: number
  unitCost: number
}

export interface Sale {
  id: number
  date: string
  quantity: number
}

export interface Allocation {
  saleId: number
  purchaseId: number
  quantity: number
  unitCost: number
}

export interface Shortage {
  saleId: number
  date: string
  requested: number
  available: number
}

export type FifoResult = {allocations: Allocation[]} | {shortage: Shortage}

const byDate = (a: Batch | Sale, b: Batch | Sale) => {
  if (a.date === b.date) {
    return a.id - b.id
  }
  return a.date < b.date ? -1 : 1
}

export function allocate(batches: Batch[], sales: Sale[]): FifoResult {
  const stock = batches.toSorted(byDate)
  const queue = sales.toSorted(byDate)
  const allocations: Allocation[] = []
  let batchIndex = 0
  let saleIndex = 0
  let taken = 0
  let covered = 0

  while (saleIndex < queue.length) {
    const sale = queue[saleIndex]
    const batch = stock[batchIndex]
    if (!batch || batch.date > sale.date) {
      return {
        shortage: {
          saleId: sale.id,
          date: sale.date,
          requested: sale.quantity,
          available: covered
        }
      }
    }

    const quantity = Math.min(sale.quantity - covered, batch.quantity - taken)
    allocations.push({
      saleId: sale.id,
      purchaseId: batch.id,
      quantity,
      unitCost: batch.unitCost
    })
    covered += quantity
    taken += quantity

    if (covered === sale.quantity) {
      saleIndex += 1
      covered = 0
    }
    if (taken === batch.quantity) {
      batchIndex += 1
      taken = 0
    }
  }
  return {allocations}
}
