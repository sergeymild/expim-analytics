import {useQuery} from '@tanstack/react-query'
import {stockBatchesQuery} from '@/shared/api'
import type {Stock} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {
  EmptyState,
  ExpandableRows,
  Modal,
  QueryView,
  RowButton,
  Table
} from '@/shared/ui'
import type {StockDrill} from '../model/drill'
import styles from './Panel.module.css'

interface Props {
  drill: StockDrill
  stock: Stock
  stockDate: string
  to?: string
  onClose: () => void
}

interface BatchesProps {
  productId: number
  productName: string
  to?: string
}

const Batches: React.FC<BatchesProps> = (props) => {
  const {t, formatMoney, formatDate, formatUnits} = useLocale()
  const batches = useQuery(stockBatchesQuery(props.productId, props.to))

  return (
    <QueryView
      query={batches}
      testId={`stock-panel.batches-${props.productId}`}
    >
      {(list) => (
        <Table label={t('stock.batchesOf', {product: props.productName})}>
          <thead>
            <tr>
              <th scope="col">{t('stock.batch')}</th>
              <th scope="col" data-num>
                {t('stock.left')}
              </th>
              <th scope="col" data-num>
                {t('stock.unitCost')}
              </th>
              <th scope="col" data-num>
                {t('common.amount')}
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((batch) => (
              <tr
                key={batch.purchaseId}
                data-testid={`stock-panel.batch-${batch.purchaseId}`}
              >
                <th scope="row">{formatDate(batch.date)}</th>
                <td data-num>
                  {t('stock.remaining', {
                    remaining: batch.remaining,
                    units: formatUnits(batch.quantity)
                  })}
                </td>
                <td data-num>{formatMoney(batch.unitCost)}</td>
                <td data-num>{formatMoney(batch.value)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </QueryView>
  )
}

export const StockPanel: React.FC<Props> = (props) => {
  const {t, formatMoney, formatUnits} = useLocale()
  const items = props.stock.items.filter(
    (item) =>
      props.drill.productId === undefined ||
      item.productId === props.drill.productId
  )
  const value = items.reduce((sum, item) => sum + item.value, 0)
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <Modal
      title={t('stock.title')}
      subtitle={
        props.drill.productId === undefined
          ? t('stock.allProducts')
          : items[0]?.productName
      }
      variant="panel"
      testId="stock-panel.dialog"
      onClose={props.onClose}
    >
      <p className={styles.value} data-testid="stock-panel.value">
        {formatMoney(value)}
      </p>
      <p className={styles.formula}>
        {t('stock.formula', {
          units: formatUnits(quantity),
          date: props.stockDate
        })}
      </p>
      {items.length === 0 && (
        <EmptyState title={t('stock.empty')} testId="stock-panel.empty" />
      )}
      {items.length > 0 && (
        <Table label={t('stock.byProduct')}>
          <thead>
            <tr>
              <th scope="col">{t('common.product')}</th>
              <th scope="col" data-num>
                {t('stock.left')}
              </th>
              <th scope="col" data-num>
                {t('common.amount')}
              </th>
            </tr>
          </thead>
          <tbody>
            <ExpandableRows
              items={items}
              itemKey={(item) => item.productId}
              initialKey={props.drill.productId}
              columns={3}
              details={(item) => (
                <div className={styles.batches}>
                  <Batches
                    productId={item.productId}
                    productName={item.productName}
                    to={props.to}
                  />
                </div>
              )}
            >
              {(item, toggle) => (
                <tr>
                  <th scope="row">
                    <RowButton
                      testId={`stock-panel.product-${item.productId}`}
                      {...toggle}
                    >
                      {item.productName}
                    </RowButton>
                  </th>
                  <td data-num>{formatUnits(item.quantity)}</td>
                  <td data-num data-strong>
                    {formatMoney(item.value)}
                  </td>
                </tr>
              )}
            </ExpandableRows>
          </tbody>
        </Table>
      )}
    </Modal>
  )
}
