import {useQuery} from '@tanstack/react-query'
import {lazy, Suspense, useState} from 'react'
import {AddOperation} from '@/features/add-operation'
import {PeriodFilter, usePeriod} from '@/features/period-filter'
import {reportQuery} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {today} from '@/shared/lib/date'
import {Button, EmptyState, PageHeader, QueryView} from '@/shared/ui'
import type {Drill} from '../model/drill'
import {groupDays} from '../model/group-days'
import {Expenses} from './Expenses'
import {Kpis} from './Kpis'
import {MetricsTable} from './MetricsTable'
import {ProfitBridge} from './ProfitBridge'
import {SalesPanel} from './SalesPanel'
import {Section} from './Section'
import {StockPanel} from './StockPanel'
import {StockSection} from './StockSection'
import {TOP_PRODUCTS, TopToggle} from './TopToggle'
import styles from './OverviewPage.module.css'

const DailyProfit = lazy(() =>
  import('./DailyProfit').then((module) => ({default: module.DailyProfit}))
)

export const OverviewPage: React.FC = () => {
  const {t, formatDate} = useLocale()
  const {preset, period, selectPreset} = usePeriod()
  const report = useQuery(reportQuery(period))
  const [drill, setDrill] = useState<Drill | null>(null)
  const [allProducts, setAllProducts] = useState(false)

  const chart = report.data && groupDays(report.data.daily)
  const products =
    report.data?.products.toSorted((a, b) => b.profit - a.profit) ?? []
  const losing = products
    .slice(TOP_PRODUCTS)
    .filter((item) => item.profit < 0).length

  const stockDate =
    period.to && period.to !== today()
      ? t('stock.onDate', {date: formatDate(period.to)})
      : t('stock.today')
  const onShowAll = () => selectPreset('all')
  const onClose = () => setDrill(null)

  return (
    <>
      <PageHeader title={t('nav.overview')}>
        <PeriodFilter />
        <AddOperation period={period} onShowAll={onShowAll} />
      </PageHeader>
      <QueryView query={report} testId="overview">
        {(data) => (
          <div className={styles.report}>
            <Kpis report={data} stockDate={stockDate} onOpen={setDrill} />
            {data.totals.quantity === 0 && (
              <EmptyState
                title={
                  preset === 'all'
                    ? t('overview.noSales')
                    : t('overview.noSalesInPeriod')
                }
                testId="overview.empty"
              >
                {preset === 'all' ? (
                  <p>{t('overview.noSalesHint')}</p>
                ) : (
                  <Button data-testid="overview.show-all" onClick={onShowAll}>
                    {t('common.showAll')}
                  </Button>
                )}
              </EmptyState>
            )}
            {data.totals.quantity > 0 && (
              <>
                <div className={styles.columns}>
                  <ProfitBridge totals={data.totals} onOpen={setDrill} />
                  {!!chart && (
                    <Section
                      title={t(`overview.profitBy.${chart.unit}`)}
                      testId="overview.daily"
                    >
                      <div className={styles.chart}>
                        <Suspense fallback={null}>
                          <DailyProfit unit={chart.unit} bars={chart.bars} />
                        </Suspense>
                      </div>
                    </Section>
                  )}
                </div>
                <Section
                  title={t('overview.products')}
                  testId="overview.products"
                >
                  <MetricsTable
                    label={t('overview.productsLabel')}
                    firstColumn={t('overview.productColumn')}
                    testId="overview.product"
                    totals={data.totals}
                    groups={products
                      .slice(0, allProducts ? undefined : TOP_PRODUCTS)
                      .map((product) => ({
                        key: String(product.productId),
                        name: product.productName,
                        metrics: product,
                        onPress: () =>
                          setDrill({
                            kind: 'sales',
                            metric: 'profit',
                            productId: product.productId,
                            scope: product.productName
                          }),
                        parts: data.rows
                          .filter((row) => row.productId === product.productId)
                          .sort((a, b) => b.profit - a.profit)
                          .map((row) => ({
                            key: row.marketplaceId,
                            name: row.marketplaceName,
                            metrics: row,
                            onPress: () =>
                              setDrill({
                                kind: 'sales',
                                metric: 'profit',
                                productId: row.productId,
                                marketplaceId: row.marketplaceId,
                                scope: `${row.productName}, ${row.marketplaceName}`
                              })
                          }))
                      }))}
                  />
                  <TopToggle
                    total={products.length}
                    losing={losing}
                    expanded={allProducts}
                    testId="overview.products-more"
                    onPress={() => setAllProducts(!allProducts)}
                  />
                </Section>
                <Section
                  title={t('overview.marketplaces')}
                  testId="overview.marketplaces"
                >
                  <MetricsTable
                    label={t('overview.marketplaces')}
                    firstColumn={t('common.marketplace')}
                    testId="overview.marketplace"
                    totals={data.totals}
                    groups={data.marketplaces
                      .toSorted((a, b) => b.profit - a.profit)
                      .map((marketplace) => ({
                        key: marketplace.marketplaceId,
                        name: marketplace.marketplaceName,
                        metrics: marketplace,
                        onPress: () =>
                          setDrill({
                            kind: 'sales',
                            metric: 'profit',
                            marketplaceId: marketplace.marketplaceId,
                            scope: marketplace.marketplaceName
                          })
                      }))}
                  />
                </Section>
                <Expenses report={data} onOpen={setDrill} />
              </>
            )}
            <StockSection
              stock={data.stock}
              stockDate={stockDate}
              onOpen={setDrill}
            />
          </div>
        )}
      </QueryView>
      {drill?.kind === 'sales' && (
        <SalesPanel drill={drill} period={period} onClose={onClose} />
      )}
      {drill?.kind === 'stock' && !!report.data && (
        <StockPanel
          drill={drill}
          stock={report.data.stock}
          stockDate={stockDate}
          to={period.to}
          onClose={onClose}
        />
      )}
    </>
  )
}
