<script setup lang="ts">
import { computed } from 'vue'

import { useBreedGroups } from '@/entities/breed-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

import { ALL_GROUPS } from '../model/filterByGroup'

/** Selected group id, or `ALL_GROUPS` for no filter. */
const model = defineModel<string>({ default: ALL_GROUPS })

const { groups, loading, error } = useBreedGroups()

const sortedGroups = computed(() =>
  [...groups.value].sort((a, b) => a.name.localeCompare(b.name, 'en')),
)

const placeholder = computed(() => {
  if (loading.value) return 'Loading groups...'
  if (error.value) return 'Groups unavailable'
  return 'All groups'
})

function onChange(value: unknown): void {
  if (typeof value === 'string') {
    model.value = value
  }
}
</script>

<template>
  <Select :model-value="model" :disabled="loading || !!error" @update:model-value="onChange">
    <SelectTrigger class="w-full sm:w-48" aria-label="Filter by group">
      <SelectValue :placeholder="placeholder" />
    </SelectTrigger>

    <SelectContent>
      <SelectItem :value="ALL_GROUPS">All groups</SelectItem>
      <SelectItem v-for="group in sortedGroups" :key="group.id" :value="group.id">
        {{ group.name }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>
