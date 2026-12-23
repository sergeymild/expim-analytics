import {describe, expect, it} from 'vitest'
import {allocate} from '../src/domain/fifo.ts'

const batches = [
  {id: 2, date: '2026-12-03', quantity: 3, unitCost: 100000},
  {id: 1, date: '2026-12-01', quantity: 1, unitCost: 80000}
]

describe('allocate', () => {
  it('spans two batches, oldest first', () => {
    const result = allocate(batches, [{id: 1, date: '2026-12-05', quantity: 2}])

    expect(result).toEqual({
      allocations: [
        {saleId: 1, purchaseId: 1, quantity: 1, unitCost: 80000},
        {saleId: 1, purchaseId: 2, quantity: 1, unitCost: 100000}
      ]
    })
  })

  it('orders sales and batches of one date by id', () => {
    const result = allocate(
      [
        {id: 2, date: '2026-12-01', quantity: 1, unitCost: 200},
        {id: 1, date: '2026-12-01', quantity: 1, unitCost: 100}
      ],
      [
        {id: 2, date: '2026-12-02', quantity: 1},
        {id: 1, date: '2026-12-02', quantity: 1}
      ]
    )

    expect(result).toEqual({
      allocations: [
        {saleId: 1, purchaseId: 1, quantity: 1, unitCost: 100},
        {saleId: 2, purchaseId: 2, quantity: 1, unitCost: 200}
      ]
    })
  })

  it('serves the earlier sale first', () => {
    const result = allocate(batches, [
      {id: 1, date: '2026-12-06', quantity: 1},
      {id: 2, date: '2026-12-05', quantity: 1}
    ])

    expect(result).toEqual({
      allocations: [
        {saleId: 2, purchaseId: 1, quantity: 1, unitCost: 80000},
        {saleId: 1, purchaseId: 2, quantity: 1, unitCost: 100000}
      ]
    })
  })

  it('returns the shortage with the available quantity', () => {
    const result = allocate(batches, [
      {id: 1, date: '2026-12-05', quantity: 3},
      {id: 2, date: '2026-12-06', quantity: 2}
    ])

    expect(result).toEqual({
      shortage: {saleId: 2, date: '2026-12-06', requested: 2, available: 1}
    })
  })

  it('does not use a batch dated after the sale', () => {
    const result = allocate(batches, [{id: 1, date: '2026-12-02', quantity: 2}])

    expect(result).toEqual({
      shortage: {saleId: 1, date: '2026-12-02', requested: 2, available: 1}
    })
  })

  it('uses a batch purchased on the sale date', () => {
    const result = allocate(batches, [{id: 1, date: '2026-12-03', quantity: 4}])

    expect(result).toEqual({
      allocations: [
        {saleId: 1, purchaseId: 1, quantity: 1, unitCost: 80000},
        {saleId: 1, purchaseId: 2, quantity: 3, unitCost: 100000}
      ]
    })
  })
})
