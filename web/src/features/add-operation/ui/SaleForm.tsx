import {useQuery} from '@tanstack/react-query'
import {catalogQuery} from '@/shared/api'
import {useLocale} from '@/shared/i18n'
import {Button} from '@/shared/ui'
import {useCreateSale} from '../api/save-operation'
import {
  checkSale,
  emptySale,
  saleAmount,
  saleCommission
} from '../model/sale-draft'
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

export const SaleForm: React.FC<Props> = (props) => {
  const {t, language} = useLocale()
  const catalog = useQuery(catalogQuery())
  const create = useCreateSale()
  const {draft, errors, change, report} = useDraft(emptySale)
  const errorText = useFormErrorText()

  const products = catalog.data?.products ?? []
  const marketplaces = catalog.data?.marketplaces ?? []

  const onSubmit = (form: HTMLFormElement) => {
    const checked = checkSale(draft, language)
    report(form, checked.errors)
    const {sale} = checked
    if (!sale) return
    const product = products.find((item) => item.id === sale.productId)
    const marketplace = marketplaces.find(
      (item) => item.id === sale.marketplaceId
    )
    create.mutate(sale, {
      onSuccess: () =>
        props.onSaved({
          kind: 'sale',
          date: sale.date,
          productName: product?.name ?? '',
          marketplaceName: marketplace?.name ?? '',
          quantity: sale.quantity,
          amount: sale.quantity * sale.unitPrice
        })
    })
  }

  return (
    <OperationForm
      testId="sale-form"
      title={t('form.newSale')}
      submitLabel={t('form.addSale')}
      catalog={catalog}
      create={create}
      onClose={props.onClose}
      onSubmit={onSubmit}
    >
      <DateField
        value={draft.date}
        error={errorText(errors.date)}
        data-testid="sale-form.date"
        onChange={change('date')}
      />
      <CatalogSelect
        label={t('common.marketplace')}
        name="marketplaceId"
        items={marketplaces}
        pending={catalog.isPending}
        value={draft.marketplaceId}
        error={errorText(errors.marketplaceId)}
        data-testid="sale-form.marketplace"
        onChange={change('marketplaceId')}
      />
      <div className={styles.wide}>
        <CatalogSelect
          label={t('common.product')}
          name="product"
          items={products}
          pending={catalog.isPending}
          value={draft.product}
          error={errorText(errors.product)}
          hint={
            catalog.isSuccess && products.length === 0 && t('form.noProducts')
          }
          data-testid="sale-form.product"
          onChange={change('product')}
        />
      </div>
      <NumberField
        kind="quantity"
        label={t('common.quantity')}
        name="quantity"
        value={draft.quantity}
        error={errorText(errors.quantity)}
        data-testid="sale-form.quantity"
        onChange={change('quantity')}
      />
      <NumberField
        kind="money"
        label={t('form.unitPrice')}
        name="unitPrice"
        value={draft.unitPrice}
        error={errorText(errors.unitPrice)}
        data-testid="sale-form.unit-price"
        onChange={change('unitPrice')}
      />
      <OrderTotal
        label={t('form.saleTotal')}
        amount={saleAmount(draft, language)}
        testId="sale-form.total"
      />
      <fieldset className={styles.expenses}>
        <legend>{t('form.saleExpenses')}</legend>
        <NumberField
          kind="money"
          label={t('metrics.commission')}
          name="commission"
          placeholder="0"
          value={saleCommission(draft, language)}
          error={errorText(errors.commission)}
          hint={
            draft.commission === null ? (
              t('form.commissionHint')
            ) : (
              <Button
                variant="link"
                data-testid="sale-form.commission-reset"
                onClick={() => change('commission')(null)}
              >
                {t('form.commissionReset')}
              </Button>
            )
          }
          data-testid="sale-form.commission"
          onChange={change('commission')}
        />
        <NumberField
          kind="money"
          label={t('metrics.logistics')}
          name="logistics"
          placeholder="0"
          value={draft.logistics}
          error={errorText(errors.logistics)}
          data-testid="sale-form.logistics"
          onChange={change('logistics')}
        />
        <NumberField
          kind="money"
          label={t('metrics.ads')}
          name="ads"
          placeholder="0"
          value={draft.ads}
          error={errorText(errors.ads)}
          data-testid="sale-form.ads"
          onChange={change('ads')}
        />
      </fieldset>
    </OperationForm>
  )
}
