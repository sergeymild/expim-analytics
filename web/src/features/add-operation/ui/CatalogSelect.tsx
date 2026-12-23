import type {ComponentProps, ReactNode} from 'react'
import {useLocale} from '@/shared/i18n'
import {SelectField} from '@/shared/ui'

interface Props extends Omit<ComponentProps<typeof SelectField>, 'disabled'> {
  items?: {id: string | number; name: string}[]
  pending: boolean
  children?: ReactNode
}

export const CatalogSelect: React.FC<Props> = ({
  items = [],
  pending,
  children,
  ...rest
}) => {
  const {t} = useLocale()

  return (
    <SelectField {...rest} disabled={pending}>
      <option value="" disabled>
        {pending ? t('common.loading') : t('common.select')}
      </option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
      {children}
    </SelectField>
  )
}
