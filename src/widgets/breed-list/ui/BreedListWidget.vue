<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { RotateCcw } from '@lucide/vue'

import { BreedCard, useBreeds } from '@/entities/breed'
import { useBreedGroups } from '@/entities/breed-group'
import { ALL_GROUPS, BreedGroupFilter, filterBreedsByGroup } from '@/features/filter-by-group'
import { BreedSearchInput, searchBreeds } from '@/features/search-breeds'
import {
  BreedSortSelect,
  DEFAULT_BREED_SORT,
  isBreedSortOption,
  sortBreeds,
  type BreedSortOption,
} from '@/features/sort-breeds'
import { ToggleFavoriteButton } from '@/features/toggle-favorite'
import { useQuerySync } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'
import { PaginationBar } from '@/shared/ui/pagination-bar'
import { Skeleton } from '@/shared/ui/skeleton'

const PAGE_SIZE = 12

const searchQuery = useQuerySync('q', '', { history: 'replace' })
const selectedGroup = useQuerySync('group', ALL_GROUPS, { history: 'push' })
const rawSort = useQuerySync('sort', DEFAULT_BREED_SORT, { history: 'push' })
const rawPage = useQuerySync('page', 1, { history: 'push' })

const sortOption = computed<BreedSortOption>({
  get: () => (isBreedSortOption(rawSort.value) ? rawSort.value : DEFAULT_BREED_SORT),
  set: (value) => {
    rawSort.value = value
  },
})

const currentPage = computed<number>({
  get: () => Math.max(1, Math.floor(rawPage.value)),
  set: (page) => {
    rawPage.value = Math.max(1, page)
  },
})

const hasActiveFilters = computed(
  () => searchQuery.value.trim() !== '' || selectedGroup.value !== ALL_GROUPS,
)

const isFullCatalogMode = computed(
  () => hasActiveFilters.value || sortOption.value !== DEFAULT_BREED_SORT,
)

const hasResettableControls = computed(() => isFullCatalogMode.value)

const { breeds, pagination, loading, error, retry } = useBreeds({
  page: currentPage,
  pageSize: PAGE_SIZE,
  fetchAll: isFullCatalogMode,
})

const { groups } = useBreedGroups()

const groupNameById = computed(() => {
  const map = new Map<string, string>()
  for (const group of groups.value) {
    map.set(group.id, group.name)
  }
  return map
})

const transformedBreeds = computed(() => {
  if (!isFullCatalogMode.value) {
    return breeds.value
  }

  const byGroup = filterBreedsByGroup(breeds.value, selectedGroup.value)
  const searched = searchBreeds(byGroup, searchQuery.value)
  return sortBreeds(searched, sortOption.value)
})

const totalRecords = computed(() =>
  isFullCatalogMode.value ? transformedBreeds.value.length : pagination.value.totalRecords,
)

const totalPages = computed(() => {
  if (isFullCatalogMode.value) {
    return Math.max(1, Math.ceil(transformedBreeds.value.length / PAGE_SIZE))
  }
  return Math.max(1, pagination.value.lastPage)
})

const effectivePage = computed(() => Math.min(currentPage.value, totalPages.value))

const displayedBreeds = computed(() => {
  if (!isFullCatalogMode.value) {
    return breeds.value
  }

  const start = (effectivePage.value - 1) * PAGE_SIZE
  return transformedBreeds.value.slice(start, start + PAGE_SIZE)
})

const rangeSummary = computed(() => {
  const total = totalRecords.value
  const count = displayedBreeds.value.length
  if (total === 0 || count === 0) return ''

  const start = (effectivePage.value - 1) * PAGE_SIZE + 1
  const end = Math.min(start + count - 1, total)
  return `Showing ${start}–${end} of ${total} breeds`
})

function getGroupName(groupId: string | null): string | null {
  if (!groupId) return null
  return groupNameById.value.get(groupId) ?? null
}

function handleSearchUpdate(value: string): void {
  searchQuery.value = value
  rawPage.value = 1
}

function handleGroupUpdate(value: string): void {
  selectedGroup.value = value
  rawPage.value = 1
}

function handleSortUpdate(value: BreedSortOption): void {
  sortOption.value = value
  rawPage.value = 1
}

function handlePageUpdate(nextPage: number): void {
  currentPage.value = nextPage
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function resetFilters(): void {
  searchQuery.value = ''
  selectedGroup.value = ALL_GROUPS
  sortOption.value = DEFAULT_BREED_SORT
  rawPage.value = 1
}
</script>

<template>
  <div class="space-y-6">
    <!-- Filters Toolbar -->
    <Card class="py-4">
      <CardContent
        class="flex flex-col gap-3 lg:flex-row lg:items-center [&_input]:h-11 [&_input]:text-base sm:[&_input]:h-10 sm:[&_input]:text-sm [&_[data-slot=select-trigger]]:h-11 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:text-base sm:[&_[data-slot=select-trigger]]:h-10 sm:[&_[data-slot=select-trigger]]:text-sm lg:[&_[data-slot=select-trigger]]:w-48"
      >
        <div class="w-full lg:flex-1">
          <BreedSearchInput
            :model-value="searchQuery"
            placeholder="Search breeds by name..."
            @update:model-value="handleSearchUpdate"
          />
        </div>

        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
          <BreedGroupFilter
            :model-value="selectedGroup"
            @update:model-value="handleGroupUpdate"
          />
          <BreedSortSelect
            :model-value="sortOption"
            @update:model-value="handleSortUpdate"
          />

          <Button
            v-if="hasResettableControls"
            type="button"
            variant="ghost"
            class="h-11 shrink-0 text-muted-foreground hover:text-foreground sm:col-span-2 sm:h-10 lg:col-span-1"
            @click="resetFilters"
          >
            <RotateCcw class="size-4" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Loading state -->
    <div
      v-if="loading"
      data-test="breeds-loading"
      class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <Skeleton
        v-for="index in PAGE_SIZE"
        :key="index"
        class="h-64 w-full rounded-xl"
      />
    </div>

    <!-- Error state -->
    <ErrorState
      v-else-if="error"
      title="Failed to load breeds"
      :message="error"
      :retrying="loading"
      @retry="retry"
    />

    <!-- Empty state -->
    <EmptyState
      v-else-if="displayedBreeds.length === 0"
      title="No breeds match your filters"
      description="Try adjusting your search query or switching to another breed group."
      :action-label="hasResettableControls ? 'Reset filters' : undefined"
      @action="resetFilters"
    />

    <!-- Success state -->
    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p class="font-medium">{{ rangeSummary }}</p>
        <p v-if="totalPages > 1">Page {{ effectivePage }} of {{ totalPages }}</p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <BreedCard
          v-for="breed in displayedBreeds"
          :key="breed.id"
          :breed="breed"
          :group-name="getGroupName(breed.groupId)"
        >
          <template #header-action>
            <ToggleFavoriteButton :breed-id="breed.id" :breed-name="breed.name" />
          </template>

          <template #actions>
            <Button as-child class="h-11 flex-1 sm:h-9">
              <RouterLink :to="{ name: 'breed-details', params: { id: breed.id } }">
                View Details
              </RouterLink>
            </Button>
            <Button as-child variant="outline" class="h-11 sm:h-9">
              <RouterLink :to="{ path: '/applications', query: { target: breed.name } }">
                Adopt
              </RouterLink>
            </Button>
          </template>
        </BreedCard>
      </div>

      <PaginationBar
        :page="effectivePage"
        :total-pages="totalPages"
        :disabled="loading"
        @update:page="handlePageUpdate"
      />
    </template>
  </div>
</template>
