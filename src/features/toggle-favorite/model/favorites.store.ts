import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'pawhome:favorites'

function getInitialFavorites(): string[] {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export const useFavoritesStore = defineStore('favorites', () => {
  const favoriteIds = ref<string[]>(getInitialFavorites())

  const favoritesCount = computed(() => favoriteIds.value.length)

  function isFavorite(breedId: string): boolean {
    return favoriteIds.value.includes(breedId)
  }

  function addFavorite(breedId: string): void {
    if (!favoriteIds.value.includes(breedId)) {
      favoriteIds.value.push(breedId)
    }
  }

  function removeFavorite(breedId: string): void {
    favoriteIds.value = favoriteIds.value.filter((id) => id !== breedId)
  }

  function toggleFavorite(breedId: string): boolean {
    if (isFavorite(breedId)) {
      removeFavorite(breedId)
      return false
    }
    addFavorite(breedId)
    return true
  }

  watch(
    favoriteIds,
    (next) => {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      }
    },
    { deep: true }
  )

  return {
    favoriteIds,
    favoritesCount,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  }
})
