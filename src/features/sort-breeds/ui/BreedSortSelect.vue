<script setup lang="ts">
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

import {
  BREED_SORT_OPTIONS,
  DEFAULT_BREED_SORT,
  isBreedSortOption,
  type BreedSortOption,
} from '../model/sortBreeds'

const model = defineModel<BreedSortOption>({ default: DEFAULT_BREED_SORT })

function onChange(value: unknown): void {
  if (isBreedSortOption(value)) {
    model.value = value
  }
}
</script>

<template>
  <Select :model-value="model" @update:model-value="onChange">
    <SelectTrigger class="w-full sm:w-48" aria-label="Sort breeds">
      <SelectValue />
    </SelectTrigger>

    <SelectContent>
      <SelectItem v-for="option in BREED_SORT_OPTIONS" :key="option.value" :value="option.value">
        {{ option.label }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>
