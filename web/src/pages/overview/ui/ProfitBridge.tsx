import type {Metrics} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {metricKey, revenueShare} from '../model/drill'
import type {Drill, Metric} from '../model/drill'
import {Section} from './Section'
import styles from './ProfitBridge.module.css'

interface Props {
  totals: Metrics
  onOpen: (drill: Drill) => void
}

const DEDUCTIONS = ['cogs', 'commission', 'logistics', 'ads'] as const

export const ProfitBridge: React.FC<Props> = (props) => {
  const {t, moneyColumn, formatPercent} = useLocale()
  const {totals} = props
  const min = Math.min(0, totals.profit)
  const scale = totals.revenue - min || 1

  const step = (
    metric: Metric,
    start: number,
    end: number,
    amount: number
  ) => ({
    metric,
    amount,
    left: ((Math.min(start, end) - min) / scale) * 100,
    width: (Math.abs(end - start) / scale) * 100
  })

  const steps = [step('revenue', 0, totals.revenue, totals.revenue)]
  let rest = totals.revenue
  for (const metric of DEDUCTIONS) {
    steps.push(step(metric, rest, rest - totals[metric], -totals[metric]))
    rest -= totals[metric]
  }
  steps.push(step('profit', 0, totals.profit, totals.profit))
  const money = moneyColumn(steps.map((item) => item.amount))

  return (
    <Section
      title={t('overview.bridge')}
      note={t('overview.bridgeNote')}
      testId="overview.bridge"
    >
      <div className={styles.steps}>
        {steps.map((item) => (
          <button
            key={item.metric}
            type="button"
            className={styles.step}
            data-metric={item.metric}
            data-loss={item.metric === 'profit' && money.isLoss(totals.profit)}
            data-testid={`overview.bridge-${item.metric}`}
            onClick={() => props.onOpen({kind: 'sales', metric: item.metric})}
          >
            <span className={styles.name}>
              {t(metricKey(item.metric, totals))}
            </span>
            <span className={styles.track}>
              {item.width > 0 && (
                <span
                  className={styles.bar}
                  style={{left: `${item.left}%`, width: `${item.width}%`}}
                />
              )}
            </span>
            <span className={styles.amount}>{money.format(item.amount)}</span>
            <span className={styles.share}>
              {formatPercent(revenueShare(totals, Math.abs(item.amount)))}
            </span>
          </button>
        ))}
      </div>
    </Section>
  )
}
