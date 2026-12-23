import {useLocale} from '@/shared/i18n'
import {TextField} from '@/shared/ui'
import type {TextFieldProps} from '@/shared/ui'

interface Props extends TextFieldProps {
  kind: 'money' | 'quantity'
}

export const NumberField: React.FC<Props> = ({kind, ...rest}) => {
  const {t} = useLocale()
  const isMoney = kind === 'money'

  return (
    <TextField
      {...rest}
      inputMode={isMoney ? 'decimal' : 'numeric'}
      suffix={isMoney ? '₽' : t('common.unitsSuffix')}
    />
  )
}
