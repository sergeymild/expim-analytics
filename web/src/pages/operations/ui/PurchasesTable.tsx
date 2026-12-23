import {useInfiniteQuery} from '@tanstack/react-query'
import {moreRows, purchasesQuery} from '@/shared/api'
import type {Period} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {MoreRows, QueryView, Table} from '@/shared/ui'
import {OperationsEmpty} from './OperationsEmpty'
import styles from './OperationsPage.module.css'

interface Props {
  period: Period
  onShowAll: () => void
}

export const PurchasesTable: React.FC<Props> = (props) => {
  const {t, formatMoney, formatDate, formatUnits} = useLocale()
  const purchases = useInfiniteQuery(purchasesQuery(props.period))

  return (
    <QueryView query={purchases} testId="operations">
      {({items, count}) =>
        items.length === 0 ? (
          <OperationsEmpty
            title={t('operations.noPurchases')}
            period={props.period}
            onShowAll={props.onShowAll}
          />
        ) : (
          <>
            <Table
              label={t('operations.purchases')}
              testId="operations.purchases"
            >
              <thead>
                <tr>
                  <th scope="col">{t('common.date')}</th>
                  <th scope="col">{t('common.product')}</th>
                  <th scope="col" data-num>
                    {t('operations.bought')}
                  </th>
                  <th scope="col" data-num data-wide>
                    {t('operations.unitCost')}
                  </th>
                  <th scope="col" data-num data-wide>
                    {t('common.amount')}
                  </th>
                  <th scope="col" data-num>
                    {t('operations.leftNow')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((purchase) => (
                  <tr
                    key={purchase.id}
                    data-testid={`operations.purchase-${purchase.id}`}
                  >
                    <td className={styles.date}>{formatDate(purchase.date)}</td>
                    <td>
                      {purchase.productName}
                      <span className={styles.detail}>
                        {t('operations.perUnit', {
                          price: formatMoney(purchase.unitCost)
                        })}
                      </span>
                    </td>
                    <td data-num>
                      {formatUnits(purchase.quantity)}
                      <span className={styles.detail}>
                        {formatMoney(purchase.total)}
                      </span>
                    </td>
                    <td data-num data-wide>
                      {formatMoney(purchase.unitCost)}
                    </td>
                    <td data-num data-wide>
                      {formatMoney(purchase.total)}
                    </td>
                    <td data-num data-strong>
                      {formatUnits(purchase.remaining)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <MoreRows
              {...moreRows(purchases)}
              shown={items.length}
              count={count}
              testId="operations.more"
            />
          </>
        )
      }
    </QueryView>
  )
}
