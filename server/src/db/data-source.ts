import {existsSync} from 'node:fs'
import path from 'node:path'
import {DataSource} from 'typeorm'
import {Expense} from '../entities/expense.ts'
import {FifoAllocation} from '../entities/fifo-allocation.ts'
import {Marketplace} from '../entities/marketplace.ts'
import {ProductListing} from '../entities/product-listing.ts'
import {Product} from '../entities/product.ts'
import {Purchase} from '../entities/purchase.ts'
import {Return} from '../entities/return.ts'
import {SaleMetrics} from '../entities/sale-metrics.ts'
import {Sale} from '../entities/sale.ts'
import {InitialSchema1798024567230} from '../migrations/1798024567230-initial-schema.ts'

export const DEFAULT_DATABASE_PATH = path.join(
  import.meta.dirname,
  '../../data/expim.db'
)

export function databasePath() {
  if (existsSync('.env')) {
    process.loadEnvFile('.env')
  }
  return process.env.DATABASE_PATH || DEFAULT_DATABASE_PATH
}

export function createDataSource(file: string) {
  return new DataSource({
    type: 'better-sqlite3',
    database: file,
    enableWAL: file !== ':memory:',
    entities: [
      Product,
      Marketplace,
      ProductListing,
      Purchase,
      Sale,
      Expense,
      Return,
      FifoAllocation,
      SaleMetrics
    ],
    migrations: [InitialSchema1798024567230]
  })
}
