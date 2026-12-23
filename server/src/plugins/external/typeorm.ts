import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {DataSource} from 'typeorm'
import {createDataSource} from '../../db/data-source.ts'
import {seed} from '../../db/seed.ts'
import {
  createTransactionQueue,
  type Transaction
} from '../../db/transaction-queue.ts'

declare module 'fastify' {
  interface FastifyInstance {
    dataSource: DataSource
    read: Transaction
    write: Transaction
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    const dataSource = createDataSource(fastify.config.DATABASE_PATH)
    await dataSource.initialize()
    fastify.addHook('onClose', () => dataSource.destroy())
    await dataSource.runMigrations()
    const {read, write} = createTransactionQueue(dataSource)
    await write(seed)
    fastify.decorate('dataSource', dataSource)
    fastify.decorate('read', read)
    fastify.decorate('write', write)
  },
  {name: 'typeorm', dependencies: ['env']}
)
