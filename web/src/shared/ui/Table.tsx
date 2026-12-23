import type {ReactNode} from 'react'
import styles from './Table.module.css'

interface TableProps {
  label: string
  testId?: string
  children: ReactNode
}

interface RowButtonProps {
  label?: string
  testId: string
  expanded?: boolean
  onPress: () => void
  children: ReactNode
}

export const Table: React.FC<TableProps> = (props) => (
  <table
    className={styles.table}
    aria-label={props.label}
    data-testid={props.testId}
  >
    {props.children}
  </table>
)

export const RowButton: React.FC<RowButtonProps> = (props) => (
  <button
    type="button"
    className={styles.button}
    aria-label={props.label}
    aria-expanded={props.expanded}
    data-testid={props.testId}
    onClick={props.onPress}
  >
    {props.expanded !== undefined && (
      <svg
        className={styles.chevron}
        viewBox="0 0 10 10"
        width="10"
        height="10"
        aria-hidden="true"
      >
        <path
          d="M3 1l4 4-4 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    )}
    <span>{props.children}</span>
  </button>
)
