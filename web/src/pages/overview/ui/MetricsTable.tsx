import {Fragment} from 'react'
import type {Metrics} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import type {MoneyColumn} from '@/shared/lib/format'
import {Meter, RowButton, Table} from '@/shared/ui'
import styles from './MetricsTable.module.css'

interface Row {
  key: string
  name: string
  metrics: Metrics
  onPress: () => void
}

interface MetricsGroup extends Row {
  parts?: Row[]
}

interface Props {
  label: string
  firstColumn: string
  testId: string
  groups: MetricsGroup[]
  totals: Metrics
}

interface MetricsProps {
  metrics: Metrics
  money: MoneyColumn
}

const amountsOf = ({revenue, cogs, expenses, profit}: Metrics) => [
  revenue,
  cogs,
  expenses,
  profit
]

const Revenue: React.FC<MetricsProps> = (props) => {
  const {t} = useLocale()

  return (
    <span className={styles.detail}>
      {t('metrics.revenue')} {props.money.format(props.metrics.revenue)}
    </span>
  )
}

const Cells: React.FC<MetricsProps> = (props) => {
  const {formatPercent, formatUnits} = useLocale()

  return (
    <>
      <td data-num data-wide>
        {formatUnits(props.metrics.quantity)}
      </td>
      <td data-num className={styles.revenue}>
        {props.money.format(props.metrics.revenue)}
      </td>
      <td data-num data-wide>
        {props.money.format(props.metrics.cogs)}
      </td>
      <td data-num data-wide>
        {props.money.format(props.metrics.expenses)}
      </td>
      <td
        data-num
        data-loss={props.money.isLoss(props.metrics.profit)}
        className={styles.profit}
      >
        {props.money.format(props.metrics.profit)}
      </td>
      <td data-num data-loss={props.metrics.profit < 0}>
        {formatPercent(props.metrics.margin)}
      </td>
    </>
  )
}

export const MetricsTable: React.FC<Props> = (props) => {
  const {t, moneyColumn} = useLocale()
  const money = moneyColumn(
    [
      props.totals,
      ...props.groups.flatMap((group) => [
        group.metrics,
        ...(group.parts ?? []).map((part) => part.metrics)
      ])
    ].flatMap(amountsOf)
  )
  const max = Math.max(
    ...props.groups.map((group) => Math.abs(group.metrics.profit))
  )

  return (
    <div className={styles.fixed}>
      <Table label={props.label} testId={props.testId}>
        <colgroup>
          <col className={styles.nameColumn} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{props.firstColumn}</th>
            <th scope="col" data-num data-wide>
              {t('common.sold')}
            </th>
            <th scope="col" data-num className={styles.revenue}>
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
            <th scope="col" data-wide className={styles.meter}>
              {t('common.comparison')}
            </th>
          </tr>
        </thead>
        <tbody>
          {props.groups.map((group) => (
            <Fragment key={group.key}>
              <tr data-strong={group.parts && ''}>
                <th scope="row">
                  <RowButton
                    testId={`${props.testId}-${group.key}`}
                    onPress={group.onPress}
                  >
                    {group.name}
                    <Revenue metrics={group.metrics} money={money} />
                  </RowButton>
                </th>
                <Cells metrics={group.metrics} money={money} />
                <td data-wide className={styles.meter}>
                  <Meter value={group.metrics.profit} max={max} tone="accent" />
                </td>
              </tr>
              {group.parts?.map((part) => (
                <tr key={part.key} className={styles.part}>
                  <th scope="row">
                    <RowButton
                      label={`${group.name}, ${part.name}`}
                      testId={`${props.testId}-${group.key}-${part.key}`}
                      onPress={part.onPress}
                    >
                      {part.name}
                      <Revenue metrics={part.metrics} money={money} />
                    </RowButton>
                  </th>
                  <Cells metrics={part.metrics} money={money} />
                  <td data-wide className={styles.meter} />
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">
              {t('common.total')}
              <Revenue metrics={props.totals} money={money} />
            </th>
            <Cells metrics={props.totals} money={money} />
            <td data-wide className={styles.meter} />
          </tr>
        </tfoot>
      </Table>
    </div>
  )
}
