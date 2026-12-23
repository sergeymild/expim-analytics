import type {ComponentProps} from 'react'
import styles from './Button.module.css'

interface Props extends ComponentProps<'button'> {
  variant?: 'primary' | 'secondary' | 'link'
}

export const Button: React.FC<Props> = ({
  variant = 'secondary',
  className = '',
  ...rest
}) => (
  <button
    type="button"
    {...rest}
    className={`${styles.button} ${styles[variant]} ${className}`}
  />
)
