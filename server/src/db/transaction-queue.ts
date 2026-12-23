import type {DataSource, EntityManager} from 'typeorm'

export type Transaction = <T>(
  run: (manager: EntityManager) => Promise<T>
) => Promise<T>

export function takeWriteLock(runner: {query(sql: string): Promise<unknown>}) {
  return runner.query('PRAGMA user_version = 0')
}

export function createTransactionQueue(dataSource: DataSource) {
  let queue: Promise<unknown> = Promise.resolve()
  const read: Transaction = (run) => {
    const result = queue.then(() => dataSource.transaction(run))
    queue = result.catch(() => {})
    return result
  }
  const write: Transaction = (run) =>
    read(async (manager) => {
      await takeWriteLock(manager)
      return run(manager)
    })
  return {read, write}
}
