import type {InfiniteData} from '@tanstack/react-query'

export const PAGE_SIZE = 50

export interface Page<T> {
  items: T[]
  count: number
}

export const nextOffset = (
  last: Page<unknown>,
  _pages: unknown,
  offset: number
) => {
  const next = offset + last.items.length
  return last.items.length > 0 && next < last.count ? next : undefined
}

export const mergePages = <P extends Page<{id: number}>>(
  data: InfiniteData<P>
): P & {shifted: boolean} => {
  const items = new Map<number, P['items'][number]>()
  for (const page of data.pages) {
    for (const item of page.items) items.set(item.id, item)
  }
  return {
    ...data.pages[data.pages.length - 1],
    items: [...items.values()],
    shifted: data.pages.some((page) => page.count !== data.pages[0].count)
  }
}

interface MoreQuery {
  hasNextPage: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  error: Error | null
  fetchNextPage: (options: {
    cancelRefetch: boolean
  }) => Promise<{data?: {shifted: boolean}}>
  refetch: (options: {cancelRefetch: boolean}) => Promise<unknown>
}

export const fetchMore = async (
  query: Pick<MoreQuery, 'fetchNextPage' | 'refetch'>
) => {
  const {data} = await query.fetchNextPage({cancelRefetch: false})
  if (data?.shifted) await query.refetch({cancelRefetch: false})
}

export const moreRows = (query: MoreQuery) => ({
  hasMore: query.hasNextPage,
  pageSize: PAGE_SIZE,
  busy: query.isFetching,
  loading: query.isFetchingNextPage,
  error:
    query.isFetchNextPageError && !query.isFetchingNextPage
      ? query.error
      : null,
  onMore: () => fetchMore(query)
})

export const firstPage = <P>(data?: InfiniteData<P>) =>
  data && {
    pages: data.pages.slice(0, 1),
    pageParams: data.pageParams.slice(0, 1)
  }
