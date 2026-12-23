import {readFileSync} from 'node:fs'
import path from 'node:path'
import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import type {EntityManager} from 'typeorm'
import type {Period} from '../../../db/within-period.ts'
import type {Amounts} from '../../../domain/metrics.ts'

declare module 'fastify' {
  interface FastifyInstance {
    reportRepository: ReportRepository
  }
}

export interface ReportRow extends Amounts {
  productId: number
  productName: string
  marketplaceId: string
  marketplaceName: string
}

const reportSql = readFileSync(
  path.join(import.meta.dirname, '../../../../sql/report.sql'),
  'utf8'
)

class ReportRepository {
  rows(manager: EntityManager, {from, to}: Period) {
    return manager.query<ReportRow[]>(reportSql, [
      {from: from ?? null, to: to ?? null}
    ])
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('reportRepository', new ReportRepository())
  },
  {name: 'report-repository'}
)
