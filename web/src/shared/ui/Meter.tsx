import styles from './Meter.module.css'

interface Props {
  value: number
  max: number
  tone: 'accent' | 'cost'
}

export const Meter: React.FC<Props> = (props) => {
  const share = props.max > 0 ? Math.abs(props.value) / props.max : 0
  const tone = props.value < 0 ? 'loss' : props.tone

  return (
    <span className={styles.track} aria-hidden="true">
      <span
        className={`${styles.fill} ${styles[tone]}`}
        style={{width: `${share * 100}%`}}
      />
    </span>
  )
}
