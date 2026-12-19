<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'

import { Button } from '@/shared/ui/button'

interface Props {
  title: string
  description?: string
  eyebrow?: string
  showBack?: boolean
  backLabel?: string
}

withDefaults(defineProps<Props>(), {
  showBack: false,
  backLabel: 'Back',
})

const emit = defineEmits<{
  back: []
}>()
</script>

<template>
  <header class="space-y-3">
    <Button
      v-if="showBack"
      type="button"
      variant="ghost"
      size="sm"
      class="-ml-2 text-muted-foreground hover:text-foreground"
      @click="emit('back')"
    >
      <ArrowLeft class="size-4" aria-hidden="true" />
      <span>{{ backLabel }}</span>
    </Button>

    <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div class="min-w-0 space-y-1">
        <p
          v-if="eyebrow"
          class="text-xs font-semibold tracking-wider text-primary uppercase"
        >
          {{ eyebrow }}
        </p>

        <h1 class="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {{ title }}
        </h1>

        <p v-if="description" class="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {{ description }}
        </p>

        <div v-if="$slots.meta" class="flex flex-wrap items-center gap-2 pt-1">
          <slot name="meta" />
        </div>
      </div>

      <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>
