<script setup lang="ts">
import { computed } from 'vue'
import { Heart } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { Button } from '@/shared/ui/button'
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
  <Button
    variant="outline"
    size="icon-sm"
    :aria-label="saved ? `Remove ${breedName} from favorites` : `Add ${breedName} to favorites`"
    :aria-pressed="saved"
    :title="saved ? 'Remove from favorites' : 'Add to favorites'"
    @click="handleToggle"
  >
    <Heart class="h-4 w-4 transition" :class="saved ? 'fill-primary text-primary' : ''" />
  </Button>
</template>
