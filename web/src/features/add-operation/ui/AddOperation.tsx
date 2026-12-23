import {useState} from 'react'
import type {Period} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {Button} from '@/shared/ui'
import {isOutside} from '../model/saved-operation'
import type {SavedOperation} from '../model/saved-operation'
import {PurchaseForm} from './PurchaseForm'
import {SaleForm} from './SaleForm'
import styles from './AddOperation.module.css'

interface Props {
  period: Period
  onShowAll: () => void
}

export const AddOperation: React.FC<Props> = (props) => {
  const {t, formatMoney, formatDate, formatUnits} = useLocale()
  const [form, setForm] = useState<'purchase' | 'sale' | null>(null)
  const [saved, setSaved] = useState<SavedOperation | null>(null)

  const close = () => setForm(null)

  const savedText = (operation: SavedOperation) => {
    const common = {
      product: operation.productName,
      units: formatUnits(operation.quantity),
      date: formatDate(operation.date)
    }
    return operation.kind === 'purchase'
      ? t('saved.purchase', {
          ...common,
          price: formatMoney(operation.unitCost)
        })
      : t('saved.sale', {
          ...common,
          marketplace: operation.marketplaceName,
          amount: formatMoney(operation.amount)
        })
  }

  const onSaved = (operation: SavedOperation) => {
    setSaved(operation)
    close()
  }

  return (
    <>
      <div className={styles.buttons}>
        <Button
          data-testid="operation.add-purchase"
          onClick={() => setForm('purchase')}
        >
          {t('form.addPurchase')}
        </Button>
        <Button
          variant="primary"
          data-testid="operation.add-sale"
          onClick={() => setForm('sale')}
        >
          {t('form.addSale')}
        </Button>
      </div>
      <div className={styles.status} role="status">
        {!!saved && (
          <div className={styles.notice} data-testid="operation.saved">
            <p>
              {savedText(saved)}
              {isOutside(saved.date, props.period) && (
                <span data-testid="operation.outside-period">
                  {' '}
                  {t('saved.outside')}{' '}
                  <Button
                    variant="link"
                    data-testid="operation.show-all"
                    onClick={props.onShowAll}
                  >
                    {t('common.showAll')}
                  </Button>
                </span>
              )}
            </p>
            <Button
              variant="link"
              data-testid="operation.saved-close"
              onClick={() => setSaved(null)}
            >
              {t('saved.hide')}
            </Button>
          </div>
        )}
      </div>
      {form === 'purchase' && (
        <PurchaseForm onClose={close} onSaved={onSaved} />
      )}
      {form === 'sale' && <SaleForm onClose={close} onSaved={onSaved} />}
    </>
  )
}
