import {useId} from 'react'
import type {Sale} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import styles from './SaleBreakdown.module.css'

interface Props {
  sale: Sale
}

export const SaleBreakdown: React.FC<Props> = (props) => {
  const {t, formatMoney, formatPercent, formatDate, formatUnits} = useLocale()
  const id = useId()

  return (
    <div
      className={styles.breakdown}
      data-testid={`sale.breakdown-${props.sale.id}`}
    >
      <div>
        <p id={`${id}-batches`} className={styles.title}>
          {t('breakdown.batches')}
        </p>
        <dl className={styles.lines} aria-labelledby={`${id}-batches`}>
          {props.sale.allocations.map((batch) => (
            <div key={batch.purchaseId}>
              <dt>
                <span className={styles.batch}>
                  {t('breakdown.batch', {date: formatDate(batch.purchaseDate)})}
                </span>{' '}
                <span className={styles.math}>
                  {formatUnits(batch.quantity)} × {formatMoney(batch.unitCost)}
                </span>
              </dt>
              <dd>{formatMoney(batch.cost)}</dd>
            </div>
          ))}
          <div className={styles.total}>
            <dt>{t('metrics.cogs')}</dt>
            <dd>{formatMoney(props.sale.cogs)}</dd>
          </div>
        </dl>
      </div>
      <div>
        <p id={`${id}-profit`} className={styles.title}>
          {t('breakdown.profit')}
        </p>
        <dl className={styles.lines} aria-labelledby={`${id}-profit`}>
          <div>
            <dt>
              {t('metrics.revenue')}{' '}
              <span className={styles.math}>
                {formatUnits(props.sale.quantity)} ×{' '}
                {formatMoney(props.sale.unitPrice)}
              </span>
            </dt>
            <dd>{formatMoney(props.sale.revenue)}</dd>
          </div>
          <div>
            <dt>{t('metrics.cogs')}</dt>
            <dd>{formatMoney(-props.sale.cogs)}</dd>
          </div>
          <div>
            <dt>{t('metrics.commission')}</dt>
            <dd>{formatMoney(-props.sale.commission)}</dd>
          </div>
          <div>
            <dt>{t('metrics.logistics')}</dt>
            <dd>{formatMoney(-props.sale.logistics)}</dd>
          </div>
          <div>
            <dt>{t('metrics.ads')}</dt>
            <dd>{formatMoney(-props.sale.ads)}</dd>
          </div>
          <div className={styles.total}>
            <dt>
              {props.sale.profit < 0 ? t('metrics.loss') : t('metrics.profit')}{' '}
              <span className={styles.math}>
                {t('breakdown.margin', {
                  percent: formatPercent(props.sale.margin)
                })}
              </span>
            </dt>
            <dd data-loss={props.sale.profit < 0}>
              {formatMoney(props.sale.profit)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
