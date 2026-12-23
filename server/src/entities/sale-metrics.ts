import {
  JoinColumn,
  ManyToOne,
  ViewColumn,
  ViewEntity,
  type DataSource,
  type SelectQueryBuilder,
  type ObjectLiteral
} from 'typeorm'
import {Expense} from './expense.ts'
import {FifoAllocation} from './fifo-allocation.ts'
import {Marketplace} from './marketplace.ts'
import {Product} from './product.ts'
import {Sale} from './sale.ts'

const expenseTotal =
  (type: Expense['type']) => (query: SelectQueryBuilder<ObjectLiteral>) =>
    query
      .select('COALESCE(SUM(expense.amount), 0)')
      .from(Expense, 'expense')
      .where(`expense.saleId = sale.id AND expense.type = '${type}'`)

@ViewEntity({
  name: 'sale_metrics',
  expression: (dataSource: DataSource) =>
    dataSource
      .createQueryBuilder()
      .select('sale.id', 'id')
      .addSelect('sale.date', 'date')
      .addSelect('sale.productId', 'product_id')
      .addSelect('sale.marketplaceId', 'marketplace_id')
      .addSelect('sale.unitPrice', 'unit_price')
      .addSelect('sale.quantity', 'quantity')
      .addSelect('sale.quantity * sale.unitPrice', 'revenue')
      .addSelect(
        (query) =>
          query
            .select(
              'COALESCE(SUM(allocation.quantity * allocation.unitCost), 0)'
            )
            .from(FifoAllocation, 'allocation')
            .where('allocation.saleId = sale.id'),
        'cogs'
      )
      .addSelect(expenseTotal('commission'), 'commission')
      .addSelect(expenseTotal('logistics'), 'logistics')
      .addSelect(expenseTotal('ads'), 'ads')
      .from(Sale, 'sale')
})
export class SaleMetrics {
  @ViewColumn()
  id!: number

  @ViewColumn()
  date!: string

  @ViewColumn({name: 'product_id'})
  productId!: number

  @ViewColumn({name: 'marketplace_id'})
  marketplaceId!: string

  @ViewColumn({name: 'unit_price'})
  unitPrice!: number

  @ViewColumn()
  quantity!: number

  @ViewColumn()
  revenue!: number

  @ViewColumn()
  cogs!: number

  @ViewColumn()
  commission!: number

  @ViewColumn()
  logistics!: number

  @ViewColumn()
  ads!: number

  @ManyToOne(() => Product)
  @JoinColumn({name: 'product_id'})
  product?: Product

  @ManyToOne(() => Marketplace)
  @JoinColumn({name: 'marketplace_id'})
  marketplace?: Marketplace
}
