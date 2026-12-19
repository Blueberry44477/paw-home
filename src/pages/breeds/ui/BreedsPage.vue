<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { BreedListWidget } from '@/widgets/breed-list'
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 px-4 py-8">
    <PageHeader
      title="Find the right breed for your home"
      description="Browse dog breeds, filter by group, save favorites, or apply to adopt."
    >
      <template #actions>
        <Button as-child class="h-11 w-full sm:h-10 sm:w-auto">
          <RouterLink to="/pets">
            <span>Browse Local Pets</span>
            <ArrowRight class="size-4" aria-hidden="true" />
          </RouterLink>
        </Button>
      </template>
    </PageHeader>

    <BreedListWidget />
  </main>
</template>
