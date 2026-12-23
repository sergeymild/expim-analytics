import {useInfiniteQuery} from '@tanstack/react-query'
import {SaleRows} from '@/entities/sale'
import {moreRows, salesQuery} from '@/shared/api'
import type {Period} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {MoreRows, QueryView, RowButton, Table} from '@/shared/ui'
import {OperationsEmpty} from './OperationsEmpty'
import styles from './OperationsPage.module.css'

interface Props {
  period: Period
  onShowAll: () => void
}

export const SalesTable: React.FC<Props> = (props) => {
  const {
    t,
    formatMoney,
    formatMoneyShort,
    formatPercent,
    formatDate,
    formatUnits
  } = useLocale()
  const sales = useInfiniteQuery(salesQuery(props.period))

  return (
    <QueryView query={sales} testId="operations">
      {({items, count, totals}) => {
        if (items.length === 0)
          return (
            <OperationsEmpty
              title={t('operations.noSales')}
              period={props.period}
              onShowAll={props.onShowAll}
            />
          )
        return (
          <div className={styles.sales}>
            <Table label={t('operations.sales')} testId="operations.sales">
              <thead>
                <tr>
                  <th scope="col">{t('common.date')}</th>
                  <th scope="col">{t('common.product')}</th>
                  <th scope="col" data-wide>
                    {t('common.marketplace')}
                  </th>
                  <th scope="col" data-num data-wide>
                    {t('common.sold')}
                  </th>
                  <th scope="col" data-num data-wide>
                    {t('metrics.revenue')}
                  </th>
                  <th scope="col" data-num data-wide>
                    {t('metrics.cogs')}
                  </th>
                  <th scope="col" data-num data-wide>
                    {t('metrics.expenses')}
                  </th>
                  <th scope="col" data-num>
                    {t('metrics.profit')}
                  </th>
                  <th scope="col" data-num>
                    {t('metrics.margin')}
                  </th>
                </tr>
              </thead>
              <tbody>
                <SaleRows sales={items} columns={9}>
                  {(sale, toggle) => (
                    <tr>
                      <td className={styles.date}>
                        <RowButton
                          label={t('operations.saleDetails', {
                            product: sale.productName,
                            marketplace: sale.marketplaceName,
                            date: formatDate(sale.date)
                          })}
                          testId={`operations.sale-${sale.id}`}
                          {...toggle}
                        >
                          {formatDate(sale.date)}
                        </RowButton>
                      </td>
                      <td>
                        {sale.productName}
                        <span className={styles.detail}>
                          {sale.marketplaceName}
                        </span>
                      </td>
                      <td data-wide>{sale.marketplaceName}</td>
                      <td data-num data-wide>
                        {formatUnits(sale.quantity)}
                      </td>
                      <td data-num data-wide>
                        {formatMoney(sale.revenue)}
                      </td>
                      <td data-num data-wide>
                        {formatMoney(sale.cogs)}
                      </td>
                      <td data-num data-wide>
                        {formatMoney(sale.expenses)}
                      </td>
                      <td data-num data-strong data-loss={sale.profit < 0}>
                        {formatMoney(sale.profit)}
                      </td>
                      <td data-num data-loss={sale.profit < 0}>
                        {formatPercent(sale.margin)}
                      </td>
                    </tr>
                  )}
                </SaleRows>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">{t('common.total')}</th>
                  <td>
                    <span className={styles.count}>{t('sales', {count})}</span>
                  </td>
                  <td data-wide />
                  <td data-num data-wide>
                    {formatUnits(totals.quantity)}
                  </td>
                  <td data-num data-wide>
                    {formatMoneyShort(totals.revenue)}
                  </td>
                  <td data-num data-wide>
                    {formatMoneyShort(totals.cogs)}
                  </td>
                  <td data-num data-wide>
                    {formatMoneyShort(totals.expenses)}
                  </td>
                  <td data-num data-loss={totals.profit < 0}>
                    {formatMoneyShort(totals.profit)}
                  </td>
                  <td data-num data-loss={totals.profit < 0}>
                    {formatPercent(totals.margin)}
                  </td>
                </tr>
              </tfoot>
            </Table>
            <MoreRows
              {...moreRows(sales)}
              shown={items.length}
              count={count}
              testId="operations.more"
            />
          </div>
        )
      }}
    </QueryView>
  )
}
