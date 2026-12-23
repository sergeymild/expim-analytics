import {useId, useLayoutEffect, useRef} from 'react'
import type {MouseEvent, ReactNode, SyntheticEvent} from 'react'
import {useLocale} from '@/shared/i18n'
import styles from './Modal.module.css'

interface Props {
  title: string
  subtitle?: string
  variant: 'dialog' | 'panel'
  testId: string
  busy?: boolean
  onClose: () => void
  children: ReactNode
}

export const Modal: React.FC<Props> = (props) => {
  const {t} = useLocale()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    dialog?.querySelector<HTMLInputElement>('form input')?.focus()
    return () => dialog?.close()
  }, [])

  const onCancel = (event: SyntheticEvent) => {
    event.preventDefault()
    if (!props.busy) props.onClose()
  }

  const onNativeClose = () => {
    if (!ref.current || ref.current.open) return
    if (props.busy) ref.current.showModal()
    else props.onClose()
  }

  const onBackdropPress = (event: MouseEvent) => {
    if (props.variant === 'panel' && event.target === ref.current) {
      props.onClose()
    }
  }

  return (
    <dialog
      ref={ref}
      className={`${styles.modal} ${styles[props.variant]}`}
      aria-labelledby={titleId}
      data-testid={props.testId}
      onCancel={onCancel}
      onClose={onNativeClose}
      onClick={onBackdropPress}
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <div>
            <h2 id={titleId} className={styles.title}>
              {props.title}
            </h2>
            {!!props.subtitle && (
              <p className={styles.subtitle}>{props.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label={t('common.close')}
            disabled={props.busy}
            data-testid={`${props.testId}-close`}
            onClick={props.onClose}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path
                d="M3 3l10 10M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </header>
        {props.children}
      </div>
    </dialog>
  )
}
