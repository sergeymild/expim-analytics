import {useInfiniteQuery} from '@tanstack/react-query'
import {SaleRows} from '@/entities/sale'
import {moreRows, salesQuery} from '@/shared/api'
import type {Period} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {
  EmptyState,
  Modal,
  MoreRows,
  QueryView,
  RowButton,
  Table
} from '@/shared/ui'
import {isLoss, metricKey} from '../model/drill'
import type {SalesDrill} from '../model/drill'
import {explainMetric, formatMetric} from './metric-text'
import styles from './Panel.module.css'

interface Props {
  drill: SalesDrill
  period: Period
  onClose: () => void
}

export const SalesPanel: React.FC<Props> = (props) => {
  const locale = useLocale()
  const {t, formatMoney, formatDate, formatUnits} = locale
  const {metric, productId, marketplaceId, scope} = props.drill
  const sales = useInfiniteQuery(
    salesQuery({...props.period, productId, marketplaceId})
  )
  const totals = sales.data?.totals

  return (
    <Modal
      title={t(metricKey(metric, totals))}
      subtitle={scope ?? t('salesPanel.allSales')}
      variant="panel"
      testId="sales-panel.dialog"
      onClose={props.onClose}
    >
      <QueryView query={sales} testId="sales-panel">
        {({items, count, totals}) =>
          items.length === 0 ? (
            <EmptyState
              title={t('overview.noSalesInPeriod')}
              testId="sales-panel.empty"
            />
          ) : (
            <>
              <p
                className={styles.value}
                data-loss={isLoss(totals, metric)}
                data-testid="sales-panel.value"
              >
                {formatMetric(totals, metric, locale)}
              </p>
              <p className={styles.formula}>
                {explainMetric(totals, metric, locale)}
              </p>
              <Table label={t('salesPanel.label')}>
                <thead>
                  <tr>
                    <th scope="col">{t('salesPanel.sale')}</th>
                    <th scope="col" data-num data-wide>
                      {t('salesPanel.quantityPrice')}
                    </th>
                    <th scope="col" data-num>
                      {t(metricKey(metric))}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <SaleRows sales={items} columns={3}>
                    {(sale, toggle) => (
                      <tr>
                        <th scope="row">
                          <RowButton
                            testId={`sales-panel.sale-${sale.id}`}
                            {...toggle}
                          >
                            {sale.productName}, {sale.marketplaceName}
                            <span className={styles.date}>
                              {formatDate(sale.date)}
                            </span>
                          </RowButton>
                        </th>
                        <td data-num data-wide>
                          {formatUnits(sale.quantity)} ×{' '}
                          {formatMoney(sale.unitPrice)}
                        </td>
                        <td
                          data-num
                          data-strong
                          data-loss={isLoss(sale, metric)}
                        >
                          {formatMetric(sale, metric, locale)}
                        </td>
                      </tr>
                    )}
                  </SaleRows>
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">{t('sales', {count})}</th>
                    <td data-wide />
                    <td data-num>{formatMetric(totals, metric, locale)}</td>
                  </tr>
                </tfoot>
              </Table>
              <MoreRows
                {...moreRows(sales)}
                shown={items.length}
                count={count}
                testId="sales-panel.more"
              />
            </>
          )
        }
      </QueryView>
    </Modal>
  )
}
