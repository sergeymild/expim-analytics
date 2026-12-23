import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {createDataSource} from '../src/db/data-source.ts'
import {resetDatabase} from '../src/db/reset-database.ts'
import {Product} from '../src/entities/product.ts'
import {Purchase} from '../src/entities/purchase.ts'
import {Sale} from '../src/entities/sale.ts'

let folder: string
let file: string

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'expim-'))
  file = path.join(folder, 'expim.db')
})

afterEach(() => rmSync(folder, {recursive: true, force: true}))

const counts = async () => {
  const dataSource = await createDataSource(file).initialize()
  const result = {
    products: await dataSource.manager.count(Product),
    purchases: await dataSource.manager.count(Purchase),
    sales: await dataSource.manager.count(Sale),
    pending: await dataSource.showMigrations()
  }
  await dataSource.destroy()
  return result
}

const seeded = {products: 2, purchases: 3, sales: 3, pending: false}

describe('migrations', () => {
  it('build the schema the entities describe', async () => {
    const dataSource = await createDataSource(':memory:').initialize()
    await dataSource.runMigrations()
    const {upQueries} = await dataSource.driver.createSchemaBuilder().log()
    await dataSource.destroy()

    expect(upQueries).toEqual([])
  })
})

describe('resetDatabase', () => {
  it('brings a changed database back to the assignment data', async () => {
    await resetDatabase(file)
    const dataSource = await createDataSource(file).initialize()
    await dataSource.manager.insert(Purchase, {
      productId: 1,
      date: '2026-12-08',
      quantity: 1,
      unitCost: 1
    })
    await resetDatabase(file)
    await dataSource.destroy()

    expect(await counts()).toEqual(seeded)
  })

  it('replaces a database of the old schema', async () => {
    const dataSource = await createDataSource(file).initialize()
    for (const statement of [
      'CREATE TABLE migrations (name TEXT PRIMARY KEY)',
      "INSERT INTO migrations (name) VALUES ('001-init.sql')",
      'CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT)',
      'CREATE TABLE sales (id INTEGER PRIMARY KEY, product_id INTEGER REFERENCES products (id))',
      "INSERT INTO products (id, name) VALUES (7, 'Old')",
      'INSERT INTO sales (id, product_id) VALUES (1, 7)',
      'CREATE VIEW sale_metrics AS SELECT id FROM sales'
    ]) {
      await dataSource.query(statement)
    }
    await dataSource.destroy()
    await resetDatabase(file)

    expect(await counts()).toEqual(seeded)
  })
})
