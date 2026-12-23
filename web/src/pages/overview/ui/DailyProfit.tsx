import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import type {BarShapeProps, TooltipContentProps} from 'recharts'
import type {DayMetrics} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {Table, VisuallyHidden} from '@/shared/ui'
import type {ChartUnit} from '../model/group-days'
import styles from './DailyProfit.module.css'

interface Props {
  unit: ChartUnit
  bars: DayMetrics[]
}

const TICK = {fill: 'var(--ink-soft)', fontSize: 13}

const DayBar = (props: BarShapeProps) => (
  <Rectangle
    {...props}
    radius={[4, 4, 0, 0]}
    fill={
      (props.payload as DayMetrics).profit < 0 ? 'var(--loss)' : 'var(--accent)'
    }
  />
)

const useBucketName = (unit: ChartUnit) => {
  const {t, formatDate, formatMonth} = useLocale()

  return (date: string) =>
    t(`overview.bucket.${unit}`, {
      date: unit === 'month' ? formatMonth(date) : formatDate(date)
    })
}

const DayTooltip = (props: TooltipContentProps & {unit: ChartUnit}) => {
  const {t, formatMoney} = useLocale()
  const bucketName = useBucketName(props.unit)
  const day = props.payload[0]?.payload as DayMetrics | undefined
  if (!props.active || !day) return null
  return (
    <div className={styles.tooltip}>
      <p>{bucketName(day.date)}</p>
      <p className={styles.profit}>{formatMoney(day.profit)}</p>
      <dl>
        <div>
          <dt>{t('metrics.revenue')}</dt>
          <dd>{formatMoney(day.revenue)}</dd>
        </div>
        <div>
          <dt>{t('metrics.cogs')}</dt>
          <dd>{formatMoney(-day.cogs)}</dd>
        </div>
        <div>
          <dt>{t('metrics.expenses')}</dt>
          <dd>{formatMoney(-day.expenses)}</dd>
        </div>
      </dl>
    </div>
  )
}

export const DailyProfit: React.FC<Props> = (props) => {
  const {t, formatMoney, formatMoneyCompact, formatDay, formatMonth} =
    useLocale()
  const bucketName = useBucketName(props.unit)

  return (
    <>
      <VisuallyHidden>
        <Table
          label={t(`overview.profitBy.${props.unit}`)}
          testId="overview.daily-table"
        >
          <thead>
            <tr>
              <th scope="col">{t('common.date')}</th>
              <th scope="col">{t('metrics.profit')}</th>
            </tr>
          </thead>
          <tbody>
            {props.bars.map((bar) => (
              <tr key={bar.date}>
                <th scope="row">{bucketName(bar.date)}</th>
                <td>{formatMoney(bar.profit)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </VisuallyHidden>
      <ResponsiveContainer width="100%" height={232}>
        <BarChart
          data={props.bars}
          margin={{top: 8, right: 0, bottom: 0, left: 0}}
        >
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="date"
            tick={TICK}
            tickLine={false}
            axisLine={false}
            tickFormatter={props.unit === 'month' ? formatMonth : formatDay}
            minTickGap={16}
          />
          <YAxis
            width="auto"
            tick={TICK}
            tickLine={false}
            axisLine={false}
            tickCount={4}
            domain={['auto', 'auto']}
            tickFormatter={formatMoneyCompact}
          />
          <ReferenceLine y={0} stroke="var(--ink)" ifOverflow="extendDomain" />
          <Tooltip
            content={(tooltip) => <DayTooltip {...tooltip} unit={props.unit} />}
            cursor={{fill: 'var(--tint)'}}
            isAnimationActive={false}
          />
          <Bar
            dataKey="profit"
            maxBarSize={24}
            shape={DayBar}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </>
  )
}
