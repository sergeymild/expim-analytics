import {useLocale} from '@/shared/i18n'
import {Button} from '@/shared/ui'
import styles from './TopToggle.module.css'

export const TOP_PRODUCTS = 10

interface Props {
  total: number
  losing?: number
  expanded: boolean
  testId: string
  onPress: () => void
}

export const TopToggle: React.FC<Props> = (props) => {
  const {t} = useLocale()

  if (props.total <= TOP_PRODUCTS) return null

  return (
    <div className={styles.toggle}>
      <Button
        aria-expanded={props.expanded}
        data-testid={props.testId}
        onClick={props.onPress}
      >
        {props.expanded
          ? t('list.showFewer')
          : t('list.showAllProducts', {count: props.total})}
      </Button>
      {!props.expanded && !!props.losing && (
        <span className={styles.losing} data-testid={`${props.testId}-losing`}>
          {t('list.losingOutside', {count: props.losing})}
        </span>
      )}
    </div>
  )
}
