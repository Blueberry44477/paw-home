import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { AdoptionApplication, ApplicationStatus, SubmitApplicationInput } from './types'

const INITIAL_APPLICATIONS: AdoptionApplication[] = [
  {
    id: 'app-seed-1',
    applicantName: 'Olena Koval',
    email: 'olena@example.com',
    phone: '+380671234567',
    target: 'Milo (Golden Retriever)',
    homeType: 'apartment',
    message: 'We live right next to a large park and work remotely most days.',
    status: 'pending',
    createdAt: '2026-12-10T14:20:00.000Z',
  },
]

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export const useApplicationsStore = defineStore(
  'applications',
  () => {
    const applications = ref<AdoptionApplication[]>(
      INITIAL_APPLICATIONS.map((application) => ({ ...application })),
    )

    const applicationsCount = computed(() => applications.value.length)

    function submitApplication(input: SubmitApplicationInput): AdoptionApplication {
      const created: AdoptionApplication = {
        ...input,
        id: generateId('app'),
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      applications.value.unshift(created)
      return created
    }

    function updateApplicationStatus(
      id: string,
      status: ApplicationStatus,
    ): AdoptionApplication | null {
      const index = applications.value.findIndex((item) => item.id === id)
      if (index === -1) return null

      const current = applications.value[index]
      if (!current) return null

      const updated: AdoptionApplication = {
        ...current,
        status,
      }
      applications.value[index] = updated
      return updated
    }

    function removeApplication(id: string): boolean {
      const prevLength = applications.value.length
      applications.value = applications.value.filter((item) => item.id !== id)
      return applications.value.length < prevLength
    }

    return {
      applications,
      applicationsCount,
      submitApplication,
      updateApplicationStatus,
      removeApplication,
    }
  },
  {
    persist: {
      pick: ['applications'],
    },
  },
)
