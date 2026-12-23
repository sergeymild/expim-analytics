import {useLocale} from '@/shared/i18n'
import styles from './Form.module.css'

interface Props {
  label: string
  amount: number | null
  testId: string
}

export const OrderTotal: React.FC<Props> = (props) => {
  const {formatMoney} = useLocale()

  return (
    <p className={styles.sum}>
      {props.label}{' '}
      <strong data-testid={props.testId}>
        {props.amount === null ? '—' : formatMoney(props.amount)}
      </strong>
    </p>
  )
}
