import {Link, useSearchParams} from 'react-router'
import {AddOperation} from '@/features/add-operation'
import {PeriodFilter, usePeriod} from '@/features/period-filter'
import {useLocale} from '@/shared/i18n'
import {PageHeader} from '@/shared/ui'
import {PurchasesTable} from './PurchasesTable'
import {SalesTable} from './SalesTable'
import styles from './OperationsPage.module.css'

const TABS = ['sales', 'purchases'] as const

export const OperationsPage: React.FC = () => {
  const {t} = useLocale()
  const [params] = useSearchParams()
  const {period, selectPreset} = usePeriod()
  const tab = params.get('tab') === 'purchases' ? 'purchases' : 'sales'
  const onShowAll = () => selectPreset('all')

  const tabSearch = (id: string) => {
    const search = new URLSearchParams(params)
    search.set('tab', id)
    return `?${search}`
  }

  return (
    <>
      <PageHeader title={t('nav.operations')}>
        <PeriodFilter />
        <AddOperation period={period} onShowAll={onShowAll} />
      </PageHeader>
      <nav className={styles.tabs} aria-label={t('operations.kind')}>
        {TABS.map((item) => (
          <Link
            key={item}
            to={tabSearch(item)}
            className={styles.tab}
            aria-current={item === tab ? 'page' : undefined}
            data-testid={`operations.tab-${item}`}
          >
            {t(`operations.${item}`)}
          </Link>
        ))}
      </nav>
      {tab === 'sales' ? (
        <SalesTable period={period} onShowAll={onShowAll} />
      ) : (
        <PurchasesTable period={period} onShowAll={onShowAll} />
      )}
    </>
  )
}
