import {useQuery} from '@tanstack/react-query'
import {catalogQuery} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {TextField} from '@/shared/ui'
import {useCreatePurchase} from '../api/save-operation'
import {orderAmount} from '../model/limits'
import {
  checkPurchase,
  emptyPurchase,
  NEW_PRODUCT
} from '../model/purchase-draft'
import type {SavedOperation} from '../model/saved-operation'
import {CatalogSelect} from './CatalogSelect'
import {DateField} from './DateField'
import styles from './Form.module.css'
import {NumberField} from './NumberField'
import {OperationForm} from './OperationForm'
import {OrderTotal} from './OrderTotal'
import {useDraft} from './use-draft'
import {useFormErrorText} from './use-form-error-text'

interface Props {
  onClose: () => void
  onSaved: (operation: SavedOperation) => void
}

export const PurchaseForm: React.FC<Props> = (props) => {
  const {t, language} = useLocale()
  const catalog = useQuery(catalogQuery())
  const create = useCreatePurchase()
  const {draft, errors, change, report} = useDraft(emptyPurchase)
  const errorText = useFormErrorText()

  const onSubmit = (form: HTMLFormElement) => {
    const checked = checkPurchase(draft, language)
    report(form, checked.errors)
    const {purchase} = checked
    if (!purchase) return
    create.mutate(purchase, {
      onSuccess: ({productName}) =>
        props.onSaved({
          kind: 'purchase',
          date: purchase.date,
          productName,
          quantity: purchase.quantity,
          unitCost: purchase.unitCost
        })
    })
  }

  return (
    <OperationForm
      testId="purchase-form"
      title={t('form.newPurchase')}
      submitLabel={t('form.addPurchase')}
      catalog={catalog}
      create={create}
      onClose={props.onClose}
      onSubmit={onSubmit}
    >
      <DateField
        value={draft.date}
        error={errorText(errors.date)}
        data-testid="purchase-form.date"
        onChange={change('date')}
      />
      <CatalogSelect
        label={t('common.product')}
        name="product"
        items={catalog.data?.products}
        pending={catalog.isPending}
        value={draft.product}
        error={errorText(errors.product)}
        data-testid="purchase-form.product"
        onChange={change('product')}
      >
        <option value={NEW_PRODUCT}>{t('form.newProduct')}</option>
      </CatalogSelect>
      {draft.product === NEW_PRODUCT && (
        <div className={styles.wide}>
          <TextField
            label={t('form.productName')}
            name="productName"
            value={draft.productName}
            error={errorText(errors.productName)}
            data-testid="purchase-form.product-name"
            onChange={change('productName')}
          />
        </div>
      )}
      <NumberField
        kind="quantity"
        label={t('common.quantity')}
        name="quantity"
        value={draft.quantity}
        error={errorText(errors.quantity)}
        data-testid="purchase-form.quantity"
        onChange={change('quantity')}
      />
      <NumberField
        kind="money"
        label={t('form.unitCost')}
        name="unitCost"
        value={draft.unitCost}
        error={errorText(errors.unitCost)}
        data-testid="purchase-form.unit-cost"
        onChange={change('unitCost')}
      />
      <OrderTotal
        label={t('form.purchaseTotal')}
        amount={orderAmount(draft.quantity, draft.unitCost, language)}
        testId="purchase-form.total"
      />
    </OperationForm>
  )
}
