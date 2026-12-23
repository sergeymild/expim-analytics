import {useState} from 'react'
import type {Stock} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {EmptyState, Meter, RowButton, Table} from '@/shared/ui'
import type {Drill} from '../model/drill'
import {Section} from './Section'
import {TOP_PRODUCTS, TopToggle} from './TopToggle'

interface Props {
  stock: Stock
  stockDate: string
  onOpen: (drill: Drill) => void
}

export const StockSection: React.FC<Props> = (props) => {
  const {t, moneyColumn, formatUnits} = useLocale()
  const [expanded, setExpanded] = useState(false)
  const {items} = props.stock
  const money = moneyColumn([props.stock.value])

  return (
    <Section
      title={t('stock.title')}
      note={t('stock.note', {date: props.stockDate})}
      testId="overview.stock"
    >
      {items.length === 0 && (
        <EmptyState title={t('stock.empty')} testId="overview.stock-empty" />
      )}
      {items.length > 0 && (
        <Table label={t('stock.byProduct')}>
          <thead>
            <tr>
              <th scope="col">{t('common.product')}</th>
              <th scope="col" data-wide>
                {t('stock.batches')}
              </th>
              <th scope="col" data-wide>
                {t('common.comparison')}
              </th>
              <th scope="col" data-num>
                {t('stock.left')}
              </th>
              <th scope="col" data-num>
                {t('common.amount')}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.slice(0, expanded ? undefined : TOP_PRODUCTS).map((item) => (
              <tr key={item.productId}>
                <th scope="row">
                  <RowButton
                    testId={`overview.stock-${item.productId}`}
                    onPress={() =>
                      props.onOpen({kind: 'stock', productId: item.productId})
                    }
                  >
                    {item.productName}
                  </RowButton>
                </th>
                <td data-wide>{t('batches', {count: item.batchCount})}</td>
                <td data-wide style={{width: '30%'}}>
                  <Meter
                    value={item.value}
                    max={items[0].value}
                    tone="accent"
                  />
                </td>
                <td data-num>{formatUnits(item.quantity)}</td>
                <td data-num data-strong>
                  {money.format(item.value)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{t('common.total')}</th>
              <td data-wide />
              <td data-wide />
              <td data-num>{formatUnits(props.stock.quantity)}</td>
              <td data-num>{money.format(props.stock.value)}</td>
            </tr>
          </tfoot>
        </Table>
      )}
      <TopToggle
        total={items.length}
        expanded={expanded}
        testId="overview.stock-more"
        onPress={() => setExpanded(!expanded)}
      />
    </Section>
  )
}
