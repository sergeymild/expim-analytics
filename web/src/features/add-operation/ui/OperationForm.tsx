import type {UseQueryResult} from '@tanstack/react-query'
import type {ReactNode, SubmitEvent} from 'react'
import {useErrorText, useLocale} from '@/shared/i18n'
import {Button, ErrorState, Modal} from '@/shared/ui'
import styles from './Form.module.css'

interface Props {
  testId: string
  title: string
  submitLabel: string
  catalog: Pick<UseQueryResult, 'data' | 'error' | 'refetch'>
  create: {isPending: boolean; error: Error | null; reset: () => void}
  onClose: () => void
  onSubmit: (form: HTMLFormElement) => void
  children: ReactNode
}

export const OperationForm: React.FC<Props> = (props) => {
  const {t} = useLocale()
  const errorText = useErrorText()
  const {catalog, create} = props

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (create.isPending) return
    create.reset()
    props.onSubmit(event.currentTarget)
  }

  return (
    <Modal
      title={props.title}
      variant="dialog"
      testId={`${props.testId}.dialog`}
      busy={create.isPending}
      onClose={props.onClose}
    >
      {!!catalog.error && !catalog.data ? (
        <ErrorState
          error={catalog.error}
          testId={`${props.testId}.load-error`}
          onRetry={catalog.refetch}
        />
      ) : (
        <form className={styles.form} noValidate onSubmit={onSubmit}>
          {props.children}
          {!!create.error && (
            <p
              className={styles.error}
              role="alert"
              data-testid={`${props.testId}.error`}
            >
              {errorText(create.error)}
            </p>
          )}
          <div className={styles.actions}>
            <Button
              disabled={create.isPending}
              data-testid={`${props.testId}.cancel`}
              onClick={props.onClose}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={create.isPending}
              data-testid={`${props.testId}.submit`}
            >
              {create.isPending ? t('common.saving') : props.submitLabel}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
