import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {Worker} from 'node:worker_threads'
import type {DataSource} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {createDataSource} from '../src/db/data-source.ts'
import {createTransactionQueue} from '../src/db/transaction-queue.ts'
import {Marketplace} from '../src/entities/marketplace.ts'

let folder: string
let file: string
let first: DataSource
let second: DataSource

beforeEach(async () => {
  folder = mkdtempSync(path.join(tmpdir(), 'expim-'))
  file = path.join(folder, 'expim.db')
  first = await createDataSource(file).initialize()
  await first.runMigrations()
  second = await createDataSource(file).initialize()
  await second.query('PRAGMA busy_timeout = 0')
})

afterEach(async () => {
  await first.destroy()
  await second.destroy()
  rmSync(folder, {recursive: true, force: true})
})

const lock = async () => {
  await second.query('BEGIN IMMEDIATE')
  await second.query('ROLLBACK')
}

const holdLockInThread = () =>
  new Worker(
    `const {parentPort, workerData} = require('node:worker_threads')
    const db = new (require('better-sqlite3'))(workerData)
    db.exec("BEGIN IMMEDIATE; INSERT INTO marketplaces VALUES ('a', 'A')")
    parentPort.postMessage('locked')
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300)
    db.exec('COMMIT')
    db.close()`,
    {eval: true, workerData: file}
  )

describe('transaction queue', () => {
  it('takes the write lock before a write reads', async () => {
    const {write} = createTransactionQueue(first)

    await write(async () => {
      await expect(lock()).rejects.toThrow('database is locked')
    })
  })

  it('leaves the write lock free during a read', async () => {
    const {read} = createTransactionQueue(first)

    await read(async (manager) => {
      await manager.count(Marketplace)
      await expect(lock()).resolves.toBeUndefined()
    })
  })

  it('waits for another writer instead of failing', async () => {
    const {write} = createTransactionQueue(first)
    const worker = holdLockInThread()
    await new Promise((resolve) => worker.once('message', resolve))

    const seen = await write(async (manager) => {
      const count = await manager.count(Marketplace)
      await manager.insert(Marketplace, {id: 'b', name: 'B'})
      return count
    })

    expect(seen).toBe(1)
  })
})
