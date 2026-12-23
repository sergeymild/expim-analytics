import type {ReactNode} from 'react'
import styles from './VisuallyHidden.module.css'

interface Props {
  children: ReactNode
}

export const VisuallyHidden: React.FC<Props> = (props) => (
  <div className={styles.hidden}>{props.children}</div>
)
