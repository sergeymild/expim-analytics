import {InfiniteQueryObserver, QueryClient} from '@tanstack/react-query'
import {describe, expect, it} from 'vitest'
import {
  fetchMore,
  firstPage,
  mergePages,
  moreRows,
  nextOffset,
  PAGE_SIZE
} from './page'

const page = (ids: number[], count: number) => ({
  items: ids.map((id) => ({id})),
  count
})

const wait = () => new Promise((resolve) => setTimeout(resolve, 10))

const openList = async () => {
  const ids = [6, 5, 4, 3, 2, 1]
  const offsets: number[] = []
  const client = new QueryClient({
    defaultOptions: {queries: {networkMode: 'always', staleTime: Infinity}}
  })
  const observer = new InfiniteQueryObserver(client, {
    queryKey: ['rows'],
    queryFn: async ({pageParam}) => {
      offsets.push(pageParam)
      const result = page(ids.slice(pageParam, pageParam + 2), ids.length)
      await wait()
      return result
    },
    initialPageParam: 0,
    getNextPageParam: nextOffset,
    select: mergePages<ReturnType<typeof page>>
  })
  const unsubscribe = observer.subscribe(() => {})
  await observer.refetch({cancelRefetch: false})
  const result = () => observer.getCurrentResult()

  return {
    offsets,
    result,
    add: () => ids.unshift(ids[0] + 1),
    invalidate: () => client.invalidateQueries(),
    more: () => fetchMore(result()),
    loadAll: async () => {
      while (result().hasNextPage) await fetchMore(result())
    },
    rows: () => result().data!.items.map((item) => item.id),
    count: () => result().data!.count,
    close: () => {
      unsubscribe()
      client.clear()
    }
  }
}

describe('nextOffset', () => {
  it('continues after the loaded rows', () => {
    expect(nextOffset(page([3, 4], 5), [], 2)).toBe(4)
  })

  it('stops at the total', () => {
    expect(nextOffset(page([5], 5), [], 4)).toBeUndefined()
  })

  it('stops on an empty page', () => {
    expect(nextOffset(page([], 5), [], 2)).toBeUndefined()
  })
})

describe('mergePages', () => {
  it('drops rows repeated after a shift and keeps the order', () => {
    const data = {
      pages: [page([5, 4], 4), page([4, 3], 5)],
      pageParams: [0, 2]
    }
    expect(mergePages(data)).toEqual({...page([5, 4, 3], 5), shifted: true})
  })

  it('is not shifted while every page counts the same', () => {
    const data = {
      pages: [page([5, 4], 3), page([3], 3)],
      pageParams: [0, 2]
    }
    expect(mergePages(data)).toEqual({...page([5, 4, 3], 3), shifted: false})
  })
})

describe('moreRows', () => {
  const failed = new Error('failed')
  const query = {
    hasNextPage: true,
    isFetching: false,
    isFetchingNextPage: false,
    isFetchNextPageError: true,
    error: failed,
    fetchNextPage: async () => ({}),
    refetch: async () => ({})
  }

  it('reports a failed next page', () => {
    expect(moreRows(query)).toMatchObject({
      hasMore: true,
      pageSize: PAGE_SIZE,
      busy: false,
      loading: false,
      error: failed
    })
  })

  it('hides the error while the page loads again', () => {
    const loading = {...query, isFetching: true, isFetchingNextPage: true}
    expect(moreRows(loading)).toMatchObject({
      busy: true,
      loading: true,
      error: null
    })
  })

  it('leaves out errors of other requests', () => {
    expect(moreRows({...query, isFetchNextPageError: false}).error).toBe(null)
  })
})

describe('fetchMore', () => {
  it('does not cancel a running refetch', async () => {
    const list = await openList()

    list.add()
    const refetch = list.invalidate()
    await list.more()
    await refetch

    expect(list.rows()).toEqual([7, 6])
    await list.loadAll()
    expect(list.rows()).toEqual([7, 6, 5, 4, 3, 2, 1])
    expect(list.rows()).toHaveLength(list.count())
    list.close()
  })

  it('reloads from the start once after a row added elsewhere', async () => {
    const list = await openList()

    list.add()
    await list.more()

    expect(list.offsets).toEqual([0, 2, 0, 2])
    expect(list.rows()).toEqual([7, 6, 5, 4])
    await list.loadAll()
    expect(list.rows()).toEqual([7, 6, 5, 4, 3, 2, 1])
    expect(list.rows()).toHaveLength(list.count())
    list.close()
  })

  it('only loads the next page when nothing changed', async () => {
    const list = await openList()

    await list.more()

    expect(list.offsets).toEqual([0, 2])
    expect(list.rows()).toEqual([6, 5, 4, 3])
    list.close()
  })
})

describe('firstPage', () => {
  it('keeps only the first page', () => {
    const data = {pages: [page([2], 2), page([1], 2)], pageParams: [0, 1]}
    expect(firstPage(data)).toEqual({pages: [page([2], 2)], pageParams: [0]})
  })

  it('leaves a missing cache missing', () => {
    expect(firstPage(undefined)).toBeUndefined()
  })
})
