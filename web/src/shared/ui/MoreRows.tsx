import {useErrorText, useLocale} from '@/shared/i18n'
import {Button} from './Button'
import styles from './MoreRows.module.css'

interface Props {
  hasMore: boolean
  shown: number
  count: number
  pageSize: number
  busy: boolean
  loading: boolean
  error: Error | null
  testId: string
  onMore: () => void
}

export const MoreRows: React.FC<Props> = (props) => {
  const {t} = useLocale()
  const errorText = useErrorText()

  if (!props.hasMore) return null

  return (
    <div className={styles.more}>
      {!!props.error && (
        <p
          className={styles.error}
          role="alert"
          data-testid={`${props.testId}-error`}
        >
          {t('common.loadFailed')}. {errorText(props.error)}
        </p>
      )}
      <Button
        data-testid={props.testId}
        disabled={props.busy}
        onClick={props.onMore}
      >
        {props.loading
          ? t('common.loading')
          : t('list.showMore', {
              count: Math.min(props.pageSize, props.count - props.shown)
            })}
      </Button>
      <span className={styles.count} data-testid={`${props.testId}-count`}>
        {t('list.shown', {shown: props.shown, total: props.count})}
      </span>
    </div>
  )
}
