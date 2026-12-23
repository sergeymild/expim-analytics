import {useState} from 'react'
import type {Period} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {isDate, MIN_DATE} from '@/shared/lib/date'
import {PRESETS, usePeriod} from '../model/period'
import styles from './PeriodFilter.module.css'

interface DatesProps {
  period: Period
  onChange: (period: Period) => void
}

const isTyped = (date: string) => isDate(date) && date >= MIN_DATE

const isSame = (a: Period, b: Period) => a.from === b.from && a.to === b.to

const toDraft = (period: Period) => ({
  period,
  from: period.from ?? '',
  to: period.to ?? ''
})

const CustomDates: React.FC<DatesProps> = (props) => {
  const {t} = useLocale()
  const [draft, setDraft] = useState(() => toDraft(props.period))

  if (!isSame(draft.period, props.period)) setDraft(toDraft(props.period))

  const {from, to} = draft
  const reversed = isTyped(from) && isTyped(to) && from > to

  const apply = (nextFrom: string, nextTo: string) => {
    setDraft({period: props.period, from: nextFrom, to: nextTo})
    const complete = [nextFrom, nextTo].every((date) => !date || isTyped(date))
    if (!complete || (nextFrom && nextTo && nextFrom > nextTo)) return
    props.onChange({from: nextFrom || undefined, to: nextTo || undefined})
  }

  return (
    <div className={styles.dates}>
      <label>
        {t('period.from')}
        <input
          type="date"
          value={from}
          aria-label={t('period.start')}
          aria-invalid={reversed}
          data-testid="period.from"
          onChange={(event) => apply(event.target.value, to)}
        />
      </label>
      <label>
        {t('period.to')}
        <input
          type="date"
          value={to}
          aria-label={t('period.end')}
          aria-invalid={reversed}
          data-testid="period.to"
          onChange={(event) => apply(from, event.target.value)}
        />
      </label>
      {reversed && (
        <span className={styles.error} role="alert">
          {t('period.reversed')}
        </span>
      )}
    </div>
  )
}

export const PeriodFilter: React.FC = () => {
  const {t, formatDate} = useLocale()
  const {preset, period, selectPreset, selectDates} = usePeriod()

  return (
    <div className={styles.filter}>
      <div
        className={styles.presets}
        role="group"
        aria-label={t('period.label')}
      >
        {PRESETS.map((item) => (
          <button
            key={item}
            type="button"
            className={styles.preset}
            aria-pressed={item === preset}
            data-testid={`period.${item}`}
            onClick={() => selectPreset(item)}
          >
            {t(`period.${item}`)}
          </button>
        ))}
      </div>
      {preset === 'custom' && (
        <CustomDates period={period} onChange={selectDates} />
      )}
      {preset !== 'custom' && period.from && period.to && (
        <span className={styles.range}>
          {formatDate(period.from)} – {formatDate(period.to)}
        </span>
      )}
    </div>
  )
}
