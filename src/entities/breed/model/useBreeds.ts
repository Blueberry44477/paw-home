import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

import { isCanceledError, type PaginationMeta } from '@/shared/api'

import { breedRepository } from '../api/breedRepository'
import type { Breed } from './types'

export interface UseBreedsOptions {
  page?: MaybeRefOrGetter<number>
  pageSize?: MaybeRefOrGetter<number>
  fetchAll?: MaybeRefOrGetter<boolean>
  immediate?: boolean
}

export function useBreeds(options: UseBreedsOptions = {}) {
  const breeds = ref<Breed[]>([])
  const pagination = ref<PaginationMeta>({
    currentPage: 1,
    lastPage: 1,
    nextPage: null,
    totalRecords: 0,
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  async function fetchBreeds(forceRefresh = false): Promise<void> {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller

    loading.value = true
    error.value = null

    try {
      if (toValue(options.fetchAll)) {
        const all = await breedRepository.getAllBreeds({ signal, forceRefresh })
        breeds.value = all
        pagination.value = {
          currentPage: 1,
          lastPage: 1,
          nextPage: null,
          totalRecords: all.length,
        }
      } else {
        const result = await breedRepository.getBreeds({
          page: toValue(options.page) ?? 1,
          pageSize: toValue(options.pageSize) ?? 12,
          signal,
        })
        breeds.value = result.items
        pagination.value = result.pagination
      }
    } catch (err: unknown) {
      if (isCanceledError(err)) return
      error.value = err instanceof Error ? err.message : 'Failed to load breeds'
    } finally {
      if (!signal.aborted) {
        loading.value = false
      }
    }
  }

  function retry(): Promise<void> {
    return fetchBreeds(true)
  }

  watch(
    () => [toValue(options.page), toValue(options.pageSize), toValue(options.fetchAll)],
    () => {
      void fetchBreeds()
    },
    { immediate: options.immediate ?? true },
  )

  onScopeDispose(() => {
    controller?.abort()
  })

  return {
    breeds,
    pagination,
    loading,
    error,
    fetchBreeds,
    retry,
  }
}
