<script setup lang="ts">
import { computed } from 'vue'
import { Calendar, MapPin, PawPrint } from '@lucide/vue'

import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'

import type { AdoptionPet, PetStatus } from '../model/types'

interface Props {
  pet: AdoptionPet
}

const props = defineProps<Props>()

const STATUS_META: Record<PetStatus, { label: string; className: string }> = {
  available: {
    label: 'Available',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  pending: {
    label: 'Pending',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  adopted: {
    label: 'Adopted',
    className: 'bg-muted text-muted-foreground',
  },
}

const statusMeta = computed(() => STATUS_META[props.pet.status])
</script>

<template>
  <Card class="flex h-full flex-col justify-between gap-4 py-5 transition-all hover:shadow-md">
    <CardHeader class="gap-2.5 pb-0">
      <div class="flex items-start justify-between gap-2">
        <Badge variant="secondary" :class="statusMeta.className">
          {{ statusMeta.label }}
        </Badge>

        <div v-if="$slots['header-action']" class="flex shrink-0 items-center gap-1">
          <slot name="header-action" />
        </div>
      </div>

      <CardTitle class="text-lg leading-snug font-bold tracking-tight">
        {{ pet.name }}
      </CardTitle>

      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span class="inline-flex items-center gap-1 font-medium text-primary">
          <PawPrint class="size-3.5 shrink-0" aria-hidden="true" />
          <span>{{ pet.breed }}</span>
        </span>
        <span class="inline-flex items-center gap-1">
          <Calendar class="size-3.5 shrink-0" aria-hidden="true" />
          <span>{{ pet.age }}</span>
        </span>
        <span class="inline-flex items-center gap-1">
          <MapPin class="size-3.5 shrink-0" aria-hidden="true" />
          <span>{{ pet.city }}</span>
        </span>
      </div>
    </CardHeader>

    <CardContent class="flex-1">
      <p class="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {{ pet.notes || 'Looking for a loving home.' }}
      </p>
    </CardContent>

    <CardFooter v-if="$slots.actions" class="flex items-center gap-2 pt-0">
      <slot name="actions" />
    </CardFooter>
  </Card>
</template>
