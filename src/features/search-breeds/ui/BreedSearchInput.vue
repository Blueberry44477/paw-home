<script setup lang="ts">
import { ref, watch } from 'vue'
import { Search, X } from '@lucide/vue'

import { DEFAULT_DEBOUNCE_MS, useDebouncedRef } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

interface Props {
  delay?: number
  placeholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  delay: DEFAULT_DEBOUNCE_MS,
  placeholder: 'Search breeds...',
})

/** The committed search query. It changes only after the user stops typing. */
const model = defineModel<string>({ default: '' })

// What is currently in the field; updates on every keystroke.
const draft = ref(model.value)
const debouncedDraft = useDebouncedRef(draft, props.delay)

watch(debouncedDraft, (value) => {
  const next = value.trim()
  if (next !== model.value) {
    model.value = next
  }
})

// Keep the field in sync when the query changes from outside (reset, Back navigation).
watch(model, (value) => {
  if (value !== draft.value.trim()) {
    draft.value = value
  }
})

function onInput(value: string | number): void {
  draft.value = String(value)
}

function clear(): void {
  draft.value = ''
  model.value = ''
}
</script>

<template>
  <div class="relative w-full">
    <Search
      class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden="true"
    />

    <Input
      :model-value="draft"
      type="text"
      enterkeyhint="search"
      autocomplete="off"
      :placeholder="placeholder"
      aria-label="Search breeds"
      class="pr-9 pl-9"
      @update:model-value="onInput"
    />

    <Button
      v-if="draft"
      type="button"
      variant="ghost"
      size="icon-sm"
      class="absolute top-1/2 right-1 -translate-y-1/2"
      aria-label="Clear search"
      @click="clear"
    >
      <X class="size-4" aria-hidden="true" />
    </Button>
  </div>
</template>
