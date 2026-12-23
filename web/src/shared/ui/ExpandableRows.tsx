import {Fragment, useState} from 'react'
import type {ReactNode} from 'react'

interface Toggle {
  expanded: boolean
  onPress: () => void
}

interface Props<T> {
  items: T[]
  itemKey: (item: T) => number
  initialKey?: number
  columns: number
  details: (item: T) => ReactNode
  children: (item: T, toggle: Toggle) => ReactNode
}

export const ExpandableRows = <T,>(props: Props<T>) => {
  const [openKey, setOpenKey] = useState(props.initialKey)

  return props.items.map((item) => {
    const key = props.itemKey(item)
    const expanded = openKey === key
    const onPress = () => setOpenKey(expanded ? undefined : key)
    return (
      <Fragment key={key}>
        {props.children(item, {expanded, onPress})}
        {expanded && (
          <tr>
            <td colSpan={props.columns} data-flush>
              {props.details(item)}
            </td>
          </tr>
        )}
      </Fragment>
    )
  })
}
