<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

import { Button } from '@/shared/ui/button'

interface Props {
  page: number
  totalPages: number
  siblingCount?: number
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  siblingCount: 1,
  disabled: false,
})

const emit = defineEmits<{
  'update:page': [page: number]
}>()

type PageItem = number | 'ellipsis'

const isFirstPage = computed(() => props.page <= 1)
const isLastPage = computed(() => props.page >= props.totalPages)

const pageItems = computed<PageItem[]>(() => {
  const total = props.totalPages
  if (total <= 1) return []

  const sibling = props.siblingCount
  const maxVisibleWithoutEllipsis = sibling * 2 + 5

  if (total <= maxVisibleWithoutEllipsis) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const leftSibling = Math.max(props.page - sibling, 2)
  const rightSibling = Math.min(props.page + sibling, total - 1)

  const items: PageItem[] = [1]

  if (leftSibling > 2) {
    items.push('ellipsis')
  }

  for (let p = leftSibling; p <= rightSibling; p += 1) {
    items.push(p)
  }

  if (rightSibling < total - 1) {
    items.push('ellipsis')
  }

  items.push(total)
  return items
})

function goToPage(target: number): void {
  if (props.disabled) return
  if (target < 1 || target > props.totalPages || target === props.page) return
  emit('update:page', target)
}
</script>

<template>
  <nav
    v-if="totalPages > 1"
    aria-label="Pagination"
    class="flex flex-wrap items-center justify-between gap-3"
  >
    <Button
      type="button"
      variant="outline"
      class="min-h-11 px-4 sm:min-h-9 sm:px-3"
      :disabled="disabled || isFirstPage"
      aria-label="Previous page"
      @click="goToPage(page - 1)"
    >
      <ChevronLeft class="size-4" aria-hidden="true" />
      <span>Previous</span>
    </Button>

    <span class="text-sm font-medium text-muted-foreground sm:hidden">
      Page {{ page }} of {{ totalPages }}
    </span>

    <div class="hidden items-center gap-1.5 sm:flex">
      <template v-for="(item, index) in pageItems" :key="`${item}-${index}`">
        <span
          v-if="item === 'ellipsis'"
          class="px-2 text-sm text-muted-foreground select-none"
          aria-hidden="true"
        >
          …
        </span>
        <Button
          v-else
          type="button"
          size="icon"
          :variant="item === page ? 'default' : 'outline'"
          :disabled="disabled"
          :aria-current="item === page ? 'page' : undefined"
          :aria-label="`Go to page ${item}`"
          @click="goToPage(item)"
        >
          {{ item }}
        </Button>
      </template>
    </div>

    <Button
      type="button"
      variant="outline"
      class="min-h-11 px-4 sm:min-h-9 sm:px-3"
      :disabled="disabled || isLastPage"
      aria-label="Next page"
      @click="goToPage(page + 1)"
    >
      <span>Next</span>
      <ChevronRight class="size-4" aria-hidden="true" />
    </Button>
  </nav>
</template>
