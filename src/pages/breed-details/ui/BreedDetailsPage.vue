<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { ArrowLeft, HeartHandshake, PawPrint } from '@lucide/vue'
import { useBreedDetails } from '@/entities/breed'
import { useBreedGroups } from '@/entities/breed-group'
import { ToggleFavoriteButton } from '@/features/toggle-favorite'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { PageHeader } from '@/shared/ui/page-header'
import { Skeleton } from '@/shared/ui/skeleton'

const route = useRoute()
const router = useRouter()
const breedId = computed(() => String(route.params.id ?? ''))

const { breed, loading, error, retry } = useBreedDetails(breedId)
const { groups } = useBreedGroups()

const isNotFound = computed(() => Boolean(error.value?.includes('404')))

const breedGroup = computed(() => {
  if (!breed.value?.groupId) return null
  return groups.value.find((group) => group.id === breed.value?.groupId) ?? null
})

function goBack(): void {
  if (window.history.state?.back) {
    router.back()
  } else {
    void router.push('/breeds')
  }
}

function formatRange(min: number, max: number, unit: string): string {
  return min === max ? `${min} ${unit}` : `${min}–${max} ${unit}`
}
</script>

<template>
  <section class="mx-auto max-w-4xl space-y-6 px-4 py-8">
    <div>
      <Button variant="ghost" size="sm" @click="goBack">
        <ArrowLeft class="size-4" aria-hidden="true" />
        Back to Breeds
      </Button>
    </div>

    <div v-if="loading" class="space-y-4">
      <Skeleton class="h-10 w-2/3" />
      <Skeleton class="h-6 w-1/3" />
      <div class="grid gap-4 sm:grid-cols-3">
        <Skeleton class="h-24 w-full" />
        <Skeleton class="h-24 w-full" />
        <Skeleton class="h-24 w-full" />
      </div>
      <Skeleton class="h-32 w-full" />
    </div>

    <EmptyState
      v-else-if="isNotFound || (!error && !breed)"
      title="Breed not found"
      description="We couldn't find a breed with this identifier."
    >
      <template #actions>
        <Button as-child variant="outline">
          <RouterLink to="/breeds">Return to catalog</RouterLink>
        </Button>
      </template>
    </EmptyState>

    <ErrorState
      v-else-if="error"
      :message="error"
      @retry="retry"
    >
      <template #actions>
        <Button as-child variant="outline">
          <RouterLink to="/breeds">Return to catalog</RouterLink>
        </Button>
      </template>
    </ErrorState>

    <template v-else-if="breed">
      <PageHeader :title="breed.name" :description="breedGroup?.name ?? 'Dog breed overview'">
        <template #actions>
          <ToggleFavoriteButton :breed-id="breed.id" :breed-name="breed.name" />
          <Button as-child>
            <RouterLink :to="{ path: '/applications', query: { target: breed.name } }">
              <HeartHandshake class="size-4" aria-hidden="true" />
              Apply to Adopt
            </RouterLink>
          </Button>
        </template>
      </PageHeader>

      <div class="flex flex-wrap items-center gap-2">
        <Badge :variant="breed.hypoallergenic ? 'default' : 'secondary'">
          {{ breed.hypoallergenic ? 'Hypoallergenic' : 'Not hypoallergenic' }}
        </Badge>
        <Badge v-if="breedGroup" variant="outline">
          <PawPrint aria-hidden="true" />
          <span>{{ breedGroup.name }}</span>
        </Badge>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <Card class="gap-2 py-5">
          <CardHeader class="pb-0">
            <CardTitle class="text-sm font-medium text-muted-foreground">Lifespan</CardTitle>
          </CardHeader>
          <CardContent class="text-2xl font-bold tracking-tight">
            {{ formatRange(breed.lifeExpectancy.min, breed.lifeExpectancy.max, 'years') }}
          </CardContent>
        </Card>

        <Card class="gap-2 py-5">
          <CardHeader class="pb-0">
            <CardTitle class="text-sm font-medium text-muted-foreground">Male Weight</CardTitle>
          </CardHeader>
          <CardContent class="text-2xl font-bold tracking-tight">
            {{ formatRange(breed.maleWeight.min, breed.maleWeight.max, 'kg') }}
          </CardContent>
        </Card>

        <Card class="gap-2 py-5">
          <CardHeader class="pb-0">
            <CardTitle class="text-sm font-medium text-muted-foreground">Female Weight</CardTitle>
          </CardHeader>
          <CardContent class="text-2xl font-bold tracking-tight">
            {{ formatRange(breed.femaleWeight.min, breed.femaleWeight.max, 'kg') }}
          </CardContent>
        </Card>
      </div>

      <Card class="gap-3">
        <CardHeader>
          <CardTitle class="text-xl font-bold">About the Breed</CardTitle>
        </CardHeader>
        <CardContent>
          <p class="text-base leading-relaxed text-muted-foreground">
            {{ breed.description || 'No description available for this breed.' }}
          </p>
        </CardContent>
      </Card>
    </template>
  </section>
</template>
