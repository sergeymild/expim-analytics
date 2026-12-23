import type {Report} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {metricKey, revenueShare} from '../model/drill'
import type {Drill, Metric} from '../model/drill'
import styles from './Kpis.module.css'

interface Props {
  report: Report
  stockDate: string
  onOpen: (drill: Drill) => void
}

export const Kpis: React.FC<Props> = (props) => {
  const {t, formatMoneyShort, formatPercent, formatUnits} = useLocale()
  const {totals, stock} = props.report

  const notes: [Metric, string][] = [
    ['revenue', t('kpi.revenueNote', {units: formatUnits(totals.quantity)})],
    [
      'expenses',
      totals.revenue > 0
        ? t('kpi.expensesNote', {
            percent: formatPercent(revenueShare(totals, totals.expenses))
          })
        : t('kpi.noRevenue')
    ],
    [
      'margin',
      totals.margin === null ? t('kpi.noRevenue') : t('kpi.marginNote')
    ]
  ]

  return (
    <div className={styles.strip}>
      <button
        type="button"
        className={`${styles.kpi} ${styles.main}`}
        data-testid="overview.kpi-profit"
        onClick={() => props.onOpen({kind: 'sales', metric: 'profit'})}
      >
        <span className={styles.label}>{t(metricKey('profit', totals))}</span>
        <span className={styles.value} data-loss={totals.profit < 0}>
          {formatMoneyShort(totals.profit)}
        </span>
        <span className={styles.note}>{t('kpi.profitNote')}</span>
      </button>
      {notes.map(([metric, note]) => (
        <button
          key={metric}
          type="button"
          className={styles.kpi}
          data-testid={`overview.kpi-${metric}`}
          onClick={() => props.onOpen({kind: 'sales', metric})}
        >
          <span className={styles.label}>{t(metricKey(metric))}</span>
          <span
            className={styles.value}
            data-loss={metric === 'margin' && totals.profit < 0}
          >
            {metric === 'margin'
              ? formatPercent(totals.margin)
              : formatMoneyShort(totals[metric])}
          </span>
          <span className={styles.note}>{note}</span>
        </button>
      ))}
      <button
        type="button"
        className={styles.kpi}
        data-testid="overview.kpi-stock"
        onClick={() => props.onOpen({kind: 'stock'})}
      >
        <span className={styles.label}>{t('stock.title')}</span>
        <span className={styles.value}>{formatMoneyShort(stock.value)}</span>
        <span className={styles.note}>
          {formatUnits(stock.quantity)} {props.stockDate}
        </span>
      </button>
    </div>
  )
}
