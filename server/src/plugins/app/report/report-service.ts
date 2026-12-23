import type {FastifyInstance} from 'fastify'
import fp from 'fastify-plugin'
import {sumMetrics, toMetrics} from '../../../domain/metrics.ts'
import type {Period} from '../../../db/within-period.ts'
import type {ProductStock} from '../stock/stock-repository.ts'
import type {ReportRow} from './report-repository.ts'

declare module 'fastify' {
  interface FastifyInstance {
    reportService: ReportService
  }
}

function byProduct(rows: ReportRow[]) {
  const groups = Map.groupBy(rows, (row) => row.productId)
  return [...groups.values()].map((group) => ({
    productId: group[0].productId,
    productName: group[0].productName,
    ...sumMetrics(group)
  }))
}

function byMarketplace(rows: ReportRow[]) {
  const groups = Map.groupBy(rows, (row) => row.marketplaceId)
  return [...groups.values()]
    .map((group) => ({
      marketplaceId: group[0].marketplaceId,
      marketplaceName: group[0].marketplaceName,
      ...sumMetrics(group)
    }))
    .sort((a, b) => a.marketplaceId.localeCompare(b.marketplaceId))
}

function toStock(items: ProductStock[]) {
  return {
    quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    value: items.reduce((sum, item) => sum + item.value, 0),
    items
  }
}

class ReportService {
  fastify: FastifyInstance

  constructor(fastify: FastifyInstance) {
    this.fastify = fastify
  }

  build(period: Period) {
    const {read, reportRepository, salesRepository, stockRepository} =
      this.fastify
    return read(async (manager) => {
      const rows = await reportRepository.rows(manager, period)
      const days = await salesRepository.daily(manager, period)
      const stock = await stockRepository.byProduct(manager, period.to)
      return {
        totals: sumMetrics(rows),
        products: byProduct(rows),
        marketplaces: byMarketplace(rows),
        rows: rows.map((row) => ({...row, ...toMetrics(row)})),
        daily: days.map((day) => ({date: day.date, ...toMetrics(day)})),
        stock: toStock(stock)
      }
    })
  }
}

export default fp(
  async (fastify: FastifyInstance) => {
    fastify.decorate('reportService', new ReportService(fastify))
  },
  {
    name: 'report-service',
    dependencies: [
      'typeorm',
      'report-repository',
      'sales-repository',
      'stock-repository'
    ]
  }
)
