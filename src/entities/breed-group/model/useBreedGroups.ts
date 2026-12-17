import { onScopeDispose, ref } from 'vue'

import { isCanceledError } from '@/shared/api'

import { breedGroupRepository } from '@/entities/breed-group'
import type { BreedGroup } from './types'

export function useBreedGroups(immediate = true) {
  const groups = ref<BreedGroup[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  async function fetchGroups(forceRefresh = false): Promise<void> {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller

    loading.value = true
    error.value = null

    try {
      groups.value = await breedGroupRepository.getGroups({ signal, forceRefresh })
    } catch (err: unknown) {
      if (isCanceledError(err)) return
      error.value = err instanceof Error ? err.message : 'Failed to load breed groups'
    } finally {
      if (!signal.aborted) {
        loading.value = false
      }
    }
  }

  function retry(): Promise<void> {
    return fetchGroups(true)
  }

  if (immediate) {
    void fetchGroups()
  }

  onScopeDispose(() => {
    controller?.abort()
  })

  return {
    groups,
    loading,
    error,
    fetchGroups,
    retry,
  }
}
