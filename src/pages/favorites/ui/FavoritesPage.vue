<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Heart } from '@lucide/vue'

import { BreedCard, useBreeds } from '@/entities/breed'
import { useBreedGroups } from '@/entities/breed-group'
import { ToggleFavoriteButton, useFavoritesStore } from '@/features/toggle-favorite'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { PageHeader } from '@/shared/ui/page-header'
import { Skeleton } from '@/shared/ui/skeleton'

const favoritesStore = useFavoritesStore()

// каталог вантажимо лише тоді, коли є що показувати
const { breeds, loading, error, retry } = useBreeds({
  fetchAll: true,
  immediate: favoritesStore.favoritesCount > 0,
})
const { groups } = useBreedGroups()

// за збереженими id знаходимо самі породи; порядок такий, як їх зберігали
const favoriteBreeds = computed(() =>
  favoritesStore.favoriteIds
    .map((id) => breeds.value.find((breed) => breed.id === id))
    .filter((breed) => breed !== undefined),
)

function groupName(groupId: string | null): string | null {
  return groups.value.find((group) => group.id === groupId)?.name ?? null
}
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 px-4 py-8">
    <PageHeader
      eyebrow="Saved"
      title="Favorites"
      description="Breeds you saved. They stay here after a page reload."
    />

    <EmptyState
      v-if="favoritesStore.favoritesCount === 0"
      title="No favorites yet"
      description="Tap the heart on any breed to save it here."
    >
      <template #icon>
        <Heart class="size-6" aria-hidden="true" />
      </template>
      <template #actions>
        <Button as-child>
          <RouterLink to="/breeds">Browse breeds</RouterLink>
        </Button>
      </template>
    </EmptyState>

    <div v-else-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Skeleton
        v-for="n in favoritesStore.favoritesCount"
        :key="n"
        class="h-56 w-full rounded-xl"
      />
    </div>

    <ErrorState v-else-if="error" :message="error" @retry="retry" />

    <TransitionGroup
      v-else
      tag="ul"
      class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="scale-95 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="scale-95 opacity-0"
      move-class="transition duration-300 ease-out"
    >
      <li v-for="breed in favoriteBreeds" :key="breed.id">
        <BreedCard :breed="breed" :group-name="groupName(breed.groupId)">
          <template #header-action>
            <ToggleFavoriteButton :breed-id="breed.id" :breed-name="breed.name" />
          </template>
          <template #actions>
            <Button as-child variant="outline" size="sm">
              <RouterLink :to="`/breeds/${breed.id}`">View details</RouterLink>
            </Button>
          </template>
        </BreedCard>
      </li>
    </TransitionGroup>
  </main>
</template>
