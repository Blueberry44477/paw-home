import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

import { isCanceledError } from '@/shared/api'

import { breedRepository } from '@/entities/breed'
import type { Breed } from './types'

export function useBreedDetails(breedId: MaybeRefOrGetter<string>) {
  const breed = ref<Breed | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  let controller: AbortController | null = null

  async function fetchBreedDetails(): Promise<void> {
    const id = toValue(breedId)
    if (!id) {
      breed.value = null
      error.value = 'Breed ID is required'
      return
    }

    controller?.abort()
    controller = new AbortController()
    const { signal } = controller

    loading.value = true
    error.value = null

    try {
      breed.value = await breedRepository.getBreedById(id, signal)
    } catch (err: unknown) {
      if (isCanceledError(err)) return
      breed.value = null
      error.value = err instanceof Error ? err.message : 'Failed to load breed details'
    } finally {
      if (!signal.aborted) {
        loading.value = false
      }
    }
  }

  function retry(): Promise<void> {
    return fetchBreedDetails()
  }

  watch(
    () => toValue(breedId),
    () => {
      void fetchBreedDetails()
    },
    { immediate: true },
  )

  onScopeDispose(() => {
    controller?.abort()
  })

  return {
    breed,
    loading,
    error,
    retry,
  }
}
