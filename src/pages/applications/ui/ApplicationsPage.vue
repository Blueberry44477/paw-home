<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { FileText, Trash2 } from '@lucide/vue'
import { toast } from 'vue-sonner'

import { ApplicationCard, useApplicationsStore } from '@/entities/application'
import { ApplicationForm } from '@/features/submit-application'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeader } from '@/shared/ui/page-header'

const route = useRoute()
const applicationsStore = useApplicationsStore()

const initialTarget = computed(() => {
  const raw = route.query.target
  return typeof raw === 'string' ? raw : ''
})

function handleRemove(id: string, target: string): void {
  const removed = applicationsStore.removeApplication(id)
  if (removed) {
    toast.info('Application canceled', {
      description: `Removed your request for ${target}.`,
    })
  }
}
</script>

<template>
  <section class="mx-auto max-w-5xl space-y-8 px-4 py-8">
    <PageHeader
      title="Adoption Applications"
      description="Submit a new adoption request or manage your existing applications."
    />

    <div class="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div class="lg:col-span-7">
        <ApplicationForm :initial-target="initialTarget" />
      </div>

      <div class="space-y-4 lg:col-span-5">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold tracking-tight text-foreground">
            Submitted Applications
          </h2>
          <span class="text-sm text-muted-foreground">
            {{ applicationsStore.applicationsCount }}
          </span>
        </div>

        <EmptyState
          v-if="applicationsStore.applications.length === 0"
          title="No applications yet"
          description="Once you submit the form, your adoption requests will appear here."
        >
          <template #icon>
            <FileText class="size-6" aria-hidden="true" />
          </template>
        </EmptyState>

        <div v-else class="space-y-4">
          <ApplicationCard
            v-for="application in applicationsStore.applications"
            :key="application.id"
            :application="application"
          >
            <template #actions>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="text-destructive hover:bg-destructive/10 hover:text-destructive"
                @click="handleRemove(application.id, application.target)"
              >
                <Trash2 class="size-4" aria-hidden="true" />
                Cancel
              </Button>
            </template>
          </ApplicationCard>
        </div>
      </div>
    </div>
  </section>
</template>
