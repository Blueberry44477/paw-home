<script setup lang="ts">
import { AlertCircle, Loader2, RefreshCw } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'

interface Props {
  title?: string
  message: string
  retryLabel?: string
  retrying?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'Something went wrong',
  retryLabel: 'Try again',
  retrying: false,
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <Card role="alert" class="border-destructive/40">
    <CardContent class="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div
        class="mb-4 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive"
      >
        <AlertCircle class="size-6" aria-hidden="true" />
      </div>

      <h3 class="text-base font-semibold tracking-tight text-foreground">
        {{ title }}
      </h3>

      <p class="mt-1.5 max-w-md text-sm text-muted-foreground">
        {{ message }}
      </p>

      <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Button type="button" :disabled="retrying" @click="emit('retry')">
          <Loader2 v-if="retrying" class="size-4 animate-spin" aria-hidden="true" />
          <RefreshCw v-else class="size-4" aria-hidden="true" />
          <span>{{ retrying ? 'Retrying...' : retryLabel }}</span>
        </Button>

        <slot name="actions" />
      </div>
    </CardContent>
  </Card>
</template>
