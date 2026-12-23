import type {UseQueryResult} from '@tanstack/react-query'
import type {ReactNode} from 'react'
import {ErrorState, Loading} from './Status'
import styles from './QueryView.module.css'

type Query<T> = Pick<
  UseQueryResult<T>,
  'data' | 'error' | 'isPending' | 'isPlaceholderData' | 'refetch'
>

interface Props<T> {
  query: Query<T> & {isFetchNextPageError?: boolean}
  testId: string
  children: (data: T) => ReactNode
}

export const QueryView = <T,>(props: Props<T>) => {
  const {data, error, isPending, isPlaceholderData, refetch} = props.query

  return (
    <>
      {isPending && <Loading />}
      {!!error && !props.query.isFetchNextPageError && (
        <ErrorState
          error={error}
          testId={`${props.testId}.error`}
          onRetry={refetch}
        />
      )}
      {data !== undefined && (
        <div className={styles.data} aria-busy={isPlaceholderData}>
          {props.children(data)}
        </div>
      )}
    </>
  )
}
