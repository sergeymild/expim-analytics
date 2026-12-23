import type {ReactNode} from 'react'
import styles from './PageHeader.module.css'

interface Props {
  title: string
  children: ReactNode
}

export const PageHeader: React.FC<Props> = (props) => (
  <header className={styles.header}>
    <h1 className={styles.title}>{props.title}</h1>
    {props.children}
  </header>
)
