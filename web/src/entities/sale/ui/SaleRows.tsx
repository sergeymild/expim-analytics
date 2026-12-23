import type {ComponentProps} from 'react'
import type {Sale} from '@/shared/api'
import {ExpandableRows} from '@/shared/ui'
import {SaleBreakdown} from './SaleBreakdown'

interface Props {
  sales: Sale[]
  columns: number
  children: ComponentProps<typeof ExpandableRows<Sale>>['children']
}

export const SaleRows: React.FC<Props> = (props) => (
  <ExpandableRows
    items={props.sales}
    itemKey={(sale) => sale.id}
    columns={props.columns}
    details={(sale) => <SaleBreakdown sale={sale} />}
  >
    {props.children}
  </ExpandableRows>
)
