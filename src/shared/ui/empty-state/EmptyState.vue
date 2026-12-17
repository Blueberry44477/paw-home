<script setup lang="ts">
import { SearchX } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'

interface Props {
  title: string
  description?: string
  actionLabel?: string
}

defineProps<Props>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <Card class="border-dashed">
    <CardContent class="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div class="mb-4 flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <slot name="icon">
          <SearchX class="size-6" aria-hidden="true" />
        </slot>
      </div>

      <h3 class="text-base font-semibold tracking-tight text-foreground">
        {{ title }}
      </h3>

      <p v-if="description" class="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {{ description }}
      </p>

      <div v-if="$slots.actions || actionLabel" class="mt-5 flex flex-wrap justify-center gap-2">
        <slot name="actions">
          <Button v-if="actionLabel" type="button" @click="emit('action')">
            {{ actionLabel }}
          </Button>
        </slot>
      </div>
    </CardContent>
  </Card>
</template>
