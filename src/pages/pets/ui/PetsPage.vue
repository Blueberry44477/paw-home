<script setup lang="ts">
import { computed, ref } from 'vue'
import { onBeforeRouteLeave, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { PawPrint, Pencil, Plus, Trash2 } from '@lucide/vue'

import { type AdoptionPet, PetCard, usePetsStore } from '@/entities/pet'
import { useQuerySync } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeader } from '@/shared/ui/page-header'

import {
  adoptionTarget,
  countPetsByFilter,
  DEFAULT_PET_FILTER,
  filterPets,
  isPetFilter,
  PET_FILTERS,
  type PetFilter,
} from '../model/filterPets'
import DeletePetDialog from './DeletePetDialog.vue'
import PetFormDialog from './PetFormDialog.vue'

const petsStore = usePetsStore()

// The status filter lives in the URL, so it survives a reload and can be shared.
const filterQuery = useQuerySync('status', DEFAULT_PET_FILTER)
const filter = computed<PetFilter>({
  get: () => (isPetFilter(filterQuery.value) ? filterQuery.value : DEFAULT_PET_FILTER),
  set: (value) => {
    filterQuery.value = value
  },
})

const counts = computed(() => countPetsByFilter(petsStore.pets))
const visiblePets = computed(() => filterPets(petsStore.pets, filter.value))
const activeFilterLabel = computed(
  () => PET_FILTERS.find((item) => item.value === filter.value)?.label.toLowerCase() ?? '',
)

const isFormOpen = ref(false)
const editingPet = ref<AdoptionPet | null>(null)
const petFormDialogRef = ref<InstanceType<typeof PetFormDialog> | null>(null)

onBeforeRouteLeave(() => {
  if (petFormDialogRef.value?.isDirty) {
    return window.confirm('You have unsaved changes in the pet form. Leave this page?')
  }
  return true
})

function openCreate(): void {
  editingPet.value = null
  isFormOpen.value = true
}

function openEdit(pet: AdoptionPet): void {
  editingPet.value = pet
  isFormOpen.value = true
}

const isDeleteOpen = ref(false)
const deletingPet = ref<AdoptionPet | null>(null)

function askDelete(pet: AdoptionPet): void {
  deletingPet.value = pet
  isDeleteOpen.value = true
}

function confirmDelete(): void {
  // deletingPet is kept so the dialog title does not change during its close animation.
  const pet = deletingPet.value
  if (pet && petsStore.deletePet(pet.id)) {
    toast('Listing deleted', { description: pet.name })
  }
}
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-6 px-4 py-8">
    <PageHeader
      eyebrow="Adoption"
      title="Adoption Pets"
      description="Pets looking for a home. Listings are saved on this device."
    >
      <template #actions>
        <Button type="button" @click="openCreate">
          <Plus class="size-4" aria-hidden="true" />
          Add a pet
        </Button>
      </template>
    </PageHeader>

    <div
      v-if="petsStore.petsCount > 0"
      role="group"
      aria-label="Filter by status"
      class="flex flex-wrap gap-2"
    >
      <Button
        v-for="item in PET_FILTERS"
        :key="item.value"
        type="button"
        size="sm"
        :variant="filter === item.value ? 'default' : 'outline'"
        :aria-pressed="filter === item.value"
        @click="filter = item.value"
      >
        {{ item.label }}
        <span class="tabular-nums opacity-70">{{ counts[item.value] }}</span>
      </Button>
    </div>

    <EmptyState
      v-if="petsStore.petsCount === 0"
      title="No pets listed yet"
      description="Add the first pet looking for a home."
      action-label="Add a pet"
      @action="openCreate"
    >
      <template #icon>
        <PawPrint class="size-6" aria-hidden="true" />
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="visiblePets.length === 0"
      :title="`No ${activeFilterLabel} pets`"
      description="Try another status or show every listing."
      action-label="Show all"
      @action="filter = 'all'"
    />

    <TransitionGroup
      v-else
      tag="ul"
      class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="scale-95 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="scale-95 opacity-0"
      move-class="transition duration-300 ease-out"
    >
      <li v-for="pet in visiblePets" :key="pet.id" data-test="pet-item">
        <PetCard :pet="pet">
          <template #header-action>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              :aria-label="`Edit ${pet.name}`"
              @click="openEdit(pet)"
            >
              <Pencil class="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="text-destructive hover:text-destructive"
              :aria-label="`Delete ${pet.name}`"
              @click="askDelete(pet)"
            >
              <Trash2 class="size-4" aria-hidden="true" />
            </Button>
          </template>

          <template v-if="pet.status !== 'adopted'" #actions>
            <Button as-child size="sm" class="w-full">
              <RouterLink :to="{ path: '/applications', query: { target: adoptionTarget(pet) } }">
                Apply to Adopt
              </RouterLink>
            </Button>
          </template>
        </PetCard>
      </li>
    </TransitionGroup>

    <PetFormDialog ref="petFormDialogRef" v-model:open="isFormOpen" :pet="editingPet" />
    <DeletePetDialog v-model:open="isDeleteOpen" :pet="deletingPet" @confirm="confirmDelete" />
  </main>
</template>
