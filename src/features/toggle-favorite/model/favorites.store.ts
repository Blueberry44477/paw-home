import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useFavoritesStore = defineStore(
  'favorites',
  () => {
    const favoriteIds = ref<string[]>([])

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

    return {
      favoriteIds,
      favoritesCount,
      isFavorite,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    }
  },
  {
    persist: {
      pick: ['favoriteIds'],
    },
  },
)
