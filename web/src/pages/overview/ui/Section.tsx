import type {ReactNode} from 'react'
import styles from './Section.module.css'

interface Props {
  title: string
  note?: ReactNode
  testId: string
  children: ReactNode
}

export const Section: React.FC<Props> = (props) => (
  <section className={styles.section} data-testid={props.testId}>
    <header className={styles.header}>
      <h2 className={styles.title}>{props.title}</h2>
      {!!props.note && <p className={styles.note}>{props.note}</p>}
    </header>
    {props.children}
  </section>
)
