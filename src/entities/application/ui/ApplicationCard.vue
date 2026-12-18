<script setup lang="ts">
import { computed } from 'vue'
import { Home, Mail, Phone, User } from '@lucide/vue'

import { Badge } from '@/shared/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'

import type { AdoptionApplication, ApplicationStatus, HomeType } from '../model/types'

interface Props {
  application: AdoptionApplication
}

const props = defineProps<Props>()

const STATUS_META: Record<ApplicationStatus, { label: string; className: string }> = {
  pending: {
    label: 'Under Review',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  approved: {
    label: 'Approved',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-destructive/15 text-destructive',
  },
}

const HOME_TYPE_LABELS: Record<HomeType, string> = {
  apartment: 'Apartment with park nearby',
  'house-with-yard': 'House with fenced yard',
  suburban: 'Suburban home',
}

const statusMeta = computed(() => STATUS_META[props.application.status])
const homeTypeLabel = computed(() => HOME_TYPE_LABELS[props.application.homeType])

const formattedDate = computed(() => {
  const date = new Date(props.application.createdAt)
  if (Number.isNaN(date.getTime())) return props.application.createdAt
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
})
</script>

<template>
  <Card class="gap-3 py-5">
    <CardHeader class="gap-2 pb-0">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-1">
          <CardTitle class="text-base font-bold tracking-tight">
            {{ application.target }}
          </CardTitle>
          <p class="text-xs text-muted-foreground">Submitted {{ formattedDate }}</p>
        </div>

        <div class="flex items-center gap-2">
          <Badge variant="secondary" :class="statusMeta.className">
            {{ statusMeta.label }}
          </Badge>
          <slot name="header-action" />
        </div>
      </div>
    </CardHeader>

    <CardContent class="space-y-3 text-sm">
      <div class="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span class="inline-flex items-center gap-1.5 text-foreground font-medium">
          <User class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{{ application.applicantName }}</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Mail class="size-3.5 shrink-0" aria-hidden="true" />
          <span>{{ application.email }}</span>
        </span>
        <span v-if="application.phone" class="inline-flex items-center gap-1.5">
          <Phone class="size-3.5 shrink-0" aria-hidden="true" />
          <span>{{ application.phone }}</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Home class="size-3.5 shrink-0" aria-hidden="true" />
          <span>{{ homeTypeLabel }}</span>
        </span>
      </div>

      <p v-if="application.message" class="rounded-lg bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
        {{ application.message }}
      </p>
    </CardContent>

    <CardFooter v-if="$slots.actions" class="flex items-center justify-end gap-2 pt-0">
      <slot name="actions" />
    </CardFooter>
  </Card>
</template>
