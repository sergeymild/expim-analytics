import {useLocale} from '@/shared/i18n'
import {MIN_DATE, today} from '@/shared/lib/date'
import {TextField} from '@/shared/ui'
import type {TextFieldProps} from '@/shared/ui'

export const DateField: React.FC<Omit<TextFieldProps, 'label'>> = (props) => {
  const {t} = useLocale()

  return (
    <TextField
      {...props}
      label={t('common.date')}
      type="date"
      name="date"
      min={MIN_DATE}
      max={today()}
    />
  )
}
