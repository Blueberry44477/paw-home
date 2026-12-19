<script setup lang="ts">
import { computed } from 'vue'

import type { AdoptionPet } from '@/entities/pet'
import { PetListingForm } from '@/features/manage-pet-listing'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'

interface Props {
  /** The pet to edit, or null to add a new one. */
  pet: AdoptionPet | null
}

const props = defineProps<Props>()
const open = defineModel<boolean>('open', { required: true })

const title = computed(() => (props.pet ? `Edit ${props.pet.name}` : 'Add a pet'))
const description = computed(() =>
  props.pet
    ? 'Update the listing details. Changes are saved on this device.'
    : 'Create a listing so people can apply to adopt this pet.',
)
</script>

<template>
  <Dialog v-model:open="open">
    <!-- Content unmounts on close, so the form starts fresh every time it opens. -->
    <DialogContent class="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>

      <PetListingForm :pet="pet" @saved="open = false" @cancel="open = false" />
    </DialogContent>
  </Dialog>
</template>
