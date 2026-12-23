import type {Period} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {Button, EmptyState} from '@/shared/ui'

interface Props {
  title: string
  period: Period
  onShowAll: () => void
}

export const OperationsEmpty: React.FC<Props> = (props) => {
  const {t} = useLocale()

  return (
    <EmptyState title={props.title} testId="operations.empty">
      {(!!props.period.from || !!props.period.to) && (
        <Button data-testid="operations.show-all" onClick={props.onShowAll}>
          {t('common.showAll')}
        </Button>
      )}
    </EmptyState>
  )
}
