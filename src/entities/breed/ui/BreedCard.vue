<script setup lang="ts">
import { computed } from 'vue'
import { HeartPulse, Scale } from '@lucide/vue'

import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'

import type { Breed, NumericRange } from '../model/types'

interface Props {
  breed: Breed
  groupName?: string | null
}

const props = defineProps<Props>()

function formatRange(range: NumericRange, unit: string): string {
  if (range.min === range.max) {
    return `${range.min} ${unit}`
  }
  return `${range.min}–${range.max} ${unit}`
}

const lifespanLabel = computed(() => formatRange(props.breed.lifeExpectancy, 'years'))

const weightLabel = computed(() => {
  const min = Math.min(props.breed.femaleWeight.min, props.breed.maleWeight.min)
  const max = Math.max(props.breed.femaleWeight.max, props.breed.maleWeight.max)
  return formatRange({ min, max }, 'kg')
})
</script>

<template>
  <Card class="flex h-full flex-col justify-between gap-4 py-5 transition-all hover:shadow-md">
    <CardHeader class="gap-2.5 pb-0">
      <div class="flex items-start justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            v-if="groupName"
            variant="secondary"
            class="border border-primary/20 bg-accent text-accent-foreground"
          >
            {{ groupName }}
          </Badge>
          <Badge
            v-if="breed.hypoallergenic"
            variant="secondary"
            class="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
          >
            Hypoallergenic
          </Badge>
        </div>

        <!-- For Inserting ToggleFavoriteButton (Issue #11) -->
        <div v-if="$slots['header-action']" class="shrink-0">
          <slot name="header-action" />
        </div>
      </div>

      <CardTitle class="text-lg leading-snug font-bold tracking-tight sm:text-xl">
        {{ breed.name }}
      </CardTitle>
    </CardHeader>

    <CardContent class="flex flex-1 flex-col justify-between gap-4">
      <p class="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {{ breed.description || 'No description available for this breed.' }}
      </p>

      <dl class="grid grid-cols-2 gap-3 rounded-xl bg-muted/70 p-3">
        <div class="space-y-0.5">
          <dt class="flex items-center gap-1 text-xs text-muted-foreground">
            <HeartPulse class="size-3.5 shrink-0" aria-hidden="true" />
            <span>Lifespan</span>
          </dt>
          <dd class="text-sm font-semibold text-foreground">{{ lifespanLabel }}</dd>
        </div>

        <div class="space-y-0.5">
          <dt class="flex items-center gap-1 text-xs text-muted-foreground">
            <Scale class="size-3.5 shrink-0" aria-hidden="true" />
            <span>Weight</span>
          </dt>
          <dd class="text-sm font-semibold text-foreground">{{ weightLabel }}</dd>
        </div>
      </dl>
    </CardContent>

    <CardFooter v-if="$slots.actions" class="flex items-center gap-2 pt-0">
      <slot name="actions" />
    </CardFooter>
  </Card>
</template>
