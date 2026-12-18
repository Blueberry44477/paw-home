<script setup lang="ts">
import { computed } from 'vue'
import { Heart } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { useFavoritesStore } from '../model/favorites.store'

const props = defineProps<{
  breedId: string
  breedName: string
}>()

const favoritesStore = useFavoritesStore()
const saved = computed(() => favoritesStore.isFavorite(props.breedId))

function handleToggle(): void {
  const added = favoritesStore.toggleFavorite(props.breedId)
  if (added) {
    toast.success('Added to favorites', { description: props.breedName })
  } else {
    toast('Removed from favorites', { description: props.breedName })
  }
}
</script>

<template>
  <button
    type="button"
    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 transition hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500/40 dark:border-white/10 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
    :aria-label="saved ? `Remove ${breedName} from favorites` : `Add ${breedName} to favorites`"
    :aria-pressed="saved"
    :title="saved ? 'Remove from favorites' : 'Add to favorites'"
    @click="handleToggle"
  >
    <Heart
      class="h-4 w-4 transition"
      :class="saved ? 'fill-orange-600 text-orange-600 dark:fill-orange-500 dark:text-orange-500' : ''"
    />
  </button>
</template>
