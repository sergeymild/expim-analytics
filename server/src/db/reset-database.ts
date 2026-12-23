import {createDataSource} from './data-source.ts'
import {seed} from './seed.ts'
import {takeWriteLock} from './transaction-queue.ts'

export async function resetDatabase(file: string) {
  const dataSource = await createDataSource(file).initialize()
  const queryRunner = dataSource.createQueryRunner()
  try {
    await queryRunner.query('PRAGMA foreign_keys = OFF')
    await queryRunner.startTransaction()
    await takeWriteLock(queryRunner)
    await queryRunner.clearDatabase()
    await dataSource.runMigrations()
    await seed(queryRunner.manager)
    await queryRunner.commitTransaction()
  } finally {
    await dataSource.destroy()
  }
}
