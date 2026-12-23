import {useMutation, useQueryClient} from '@tanstack/react-query'
import type {InfiniteData, QueryClient} from '@tanstack/react-query'
import {createPurchase, createSale, firstPage} from '@/shared/api'

const LISTS = ['sales', 'purchases']

const refresh = async (queryClient: QueryClient) => {
  await queryClient.cancelQueries()
  for (const list of LISTS) {
    queryClient.setQueriesData<InfiniteData<unknown>>(
      {queryKey: [list]},
      firstPage
    )
  }
  return queryClient.invalidateQueries()
}

export const useCreatePurchase = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPurchase,
    onSuccess: () => refresh(queryClient)
  })
}

export const useCreateSale = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSale,
    onSuccess: () => refresh(queryClient)
  })
}
