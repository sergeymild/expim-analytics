import type {ReactNode} from 'react'
import {useErrorText, useLocale} from '@/shared/i18n'
import {Button} from './Button'
import {VisuallyHidden} from './VisuallyHidden'
import styles from './Status.module.css'

interface ErrorProps {
  error: Error
  testId: string
  onRetry: () => void
}

interface EmptyProps {
  title: string
  testId: string
  children?: ReactNode
}

export const Loading: React.FC = () => {
  const {t} = useLocale()

  return (
    <div className={styles.loading} role="status">
      <VisuallyHidden>{t('common.loadingData')}</VisuallyHidden>
      <span className={styles.line} />
      <span className={styles.line} />
      <span className={styles.line} />
    </div>
  )
}

export const ErrorState: React.FC<ErrorProps> = (props) => {
  const {t} = useLocale()
  const errorText = useErrorText()

  return (
    <div className={styles.block} role="alert" data-testid={props.testId}>
      <p className={styles.title}>{t('common.loadFailed')}</p>
      <p>{errorText(props.error)}</p>
      <Button data-testid={`${props.testId}-retry`} onClick={props.onRetry}>
        {t('common.retry')}
      </Button>
    </div>
  )
}

export const EmptyState: React.FC<EmptyProps> = (props) => (
  <div className={styles.block} data-testid={props.testId}>
    <p className={styles.title}>{props.title}</p>
    {props.children}
  </div>
)
