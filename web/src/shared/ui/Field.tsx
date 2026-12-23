import {useId} from 'react'
import type {ComponentProps, ReactNode} from 'react'
import styles from './Field.module.css'

interface FieldProps {
  label: string
  hint?: ReactNode
  error?: string
}

export interface TextFieldProps
  extends FieldProps, Omit<ComponentProps<'input'>, 'onChange'> {
  suffix?: string
  onChange: (value: string) => void
}

interface SelectFieldProps
  extends FieldProps, Omit<ComponentProps<'select'>, 'onChange'> {
  onChange: (value: string) => void
}

const Shell: React.FC<
  FieldProps & {id: string; noteId?: string; children: ReactNode}
> = (props) => (
  <div className={styles.field}>
    <label className={styles.label} htmlFor={props.id}>
      {props.label}
    </label>
    {props.children}
    {!!props.noteId && (
      <div
        id={props.noteId}
        className={props.error ? styles.error : styles.hint}
      >
        {props.error ?? props.hint}
      </div>
    )}
  </div>
)

export const TextField: React.FC<TextFieldProps> = ({
  label,
  hint,
  error,
  suffix,
  onChange,
  ...rest
}) => {
  const id = useId()
  const noteId = error || hint ? `${id}-note` : undefined

  return (
    <Shell id={id} noteId={noteId} label={label} hint={hint} error={error}>
      <div className={styles.control}>
        <input
          autoComplete="off"
          {...rest}
          id={id}
          className={styles.input}
          aria-invalid={!!error}
          aria-describedby={noteId}
          onChange={(event) => onChange(event.target.value)}
        />
        {!!suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
    </Shell>
  )
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  hint,
  error,
  onChange,
  ...rest
}) => {
  const id = useId()
  const noteId = error || hint ? `${id}-note` : undefined

  return (
    <Shell id={id} noteId={noteId} label={label} hint={hint} error={error}>
      <select
        {...rest}
        id={id}
        className={styles.input}
        aria-invalid={!!error}
        aria-describedby={noteId}
        onChange={(event) => onChange(event.target.value)}
      />
    </Shell>
  )
}
