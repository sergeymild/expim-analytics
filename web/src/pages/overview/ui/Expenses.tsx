import type {Report} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {Meter, RowButton, Table, VisuallyHidden} from '@/shared/ui'
import {metricKey, revenueShare} from '../model/drill'
import type {Drill} from '../model/drill'
import {Section} from './Section'
import styles from './Expenses.module.css'

interface Props {
  report: Report
  onOpen: (drill: Drill) => void
}

const TYPES = ['commission', 'logistics', 'ads'] as const
const TOP_EXPENSES = 6

export const Expenses: React.FC<Props> = (props) => {
  const {t, moneyColumn, formatPercent} = useLocale()
  const {totals, rows} = props.report
  const types = TYPES.map((type) => ({type, amount: totals[type]})).sort(
    (a, b) => b.amount - a.amount
  )
  const places = rows
    .toSorted((a, b) => b.expenses - a.expenses)
    .slice(0, TOP_EXPENSES)
  const typeMoney = moneyColumn(types.map((item) => item.amount))
  const placeMoney = moneyColumn(places.map((row) => row.expenses))

  return (
    <Section
      title={t('expenses.title')}
      note={
        totals.expenses > 0 &&
        t('expenses.top', {
          type: t(metricKey(types[0].type)),
          percent: formatPercent(types[0].amount / totals.expenses)
        })
      }
      testId="overview.expenses"
    >
      <div className={styles.columns}>
        <Table label={t('expenses.byType')} testId="overview.expenses-types">
          <thead>
            <tr>
              <th scope="col">{t('expenses.type')}</th>
              <th scope="col" className={styles.meter}>
                <VisuallyHidden>{t('common.comparison')}</VisuallyHidden>
              </th>
              <th scope="col" data-num>
                {t('common.amount')}
              </th>
              <th scope="col" data-num>
                {t('expenses.ofRevenue')}
              </th>
            </tr>
          </thead>
          <tbody>
            {types.map(({type, amount}) => (
              <tr key={type}>
                <th scope="row">
                  <RowButton
                    testId={`overview.expenses-${type}`}
                    onPress={() => props.onOpen({kind: 'sales', metric: type})}
                  >
                    {t(metricKey(type))}
                  </RowButton>
                </th>
                <td className={styles.meter}>
                  <Meter value={amount} max={types[0].amount} tone="cost" />
                </td>
                <td data-num data-strong>
                  {typeMoney.format(amount)}
                </td>
                <td data-num>{formatPercent(revenueShare(totals, amount))}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Table label={t('expenses.highest')} testId="overview.expenses-places">
          <thead>
            <tr>
              <th scope="col">{t('expenses.highest')}</th>
              <th scope="col" className={styles.meter}>
                <VisuallyHidden>{t('common.comparison')}</VisuallyHidden>
              </th>
              <th scope="col" data-num>
                {t('common.amount')}
              </th>
              <th scope="col" data-num>
                {t('expenses.ofRevenue')}
              </th>
            </tr>
          </thead>
          <tbody>
            {places.map((row) => (
              <tr key={`${row.productId}-${row.marketplaceId}`}>
                <th scope="row">
                  <RowButton
                    testId={`overview.expenses-place-${row.productId}-${row.marketplaceId}`}
                    onPress={() =>
                      props.onOpen({
                        kind: 'sales',
                        metric: 'expenses',
                        productId: row.productId,
                        marketplaceId: row.marketplaceId,
                        scope: `${row.productName}, ${row.marketplaceName}`
                      })
                    }
                  >
                    {row.productName}, {row.marketplaceName}
                  </RowButton>
                </th>
                <td className={styles.meter}>
                  <Meter
                    value={row.expenses}
                    max={places[0].expenses}
                    tone="cost"
                  />
                </td>
                <td data-num data-strong>
                  {placeMoney.format(row.expenses)}
                </td>
                <td data-num>
                  {formatPercent(revenueShare(row, row.expenses))}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Section>
  )
}
