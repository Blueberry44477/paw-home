<script setup lang="ts">
import { computed, useId, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toast } from 'vue-sonner'
import { LoaderCircle } from '@lucide/vue'

import { type AdoptionPet, type PetStatus, usePetsStore } from '@/entities/pet'
import { toTypedSchema } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'

import {
  getPetListingInitialValues,
  NOTES_MAX_LENGTH,
  PET_STATUS_OPTIONS,
  petListingSchema,
} from '../model/petListingSchema'
import { SAVE_DELAY_MS } from '../model/savePetListing'

interface Props {
  /** The pet to edit. Leave empty to create a new listing. */
  pet?: AdoptionPet | null
  saveDelay?: number
}

const props = withDefaults(defineProps<Props>(), {
  pet: null,
  saveDelay: SAVE_DELAY_MS,
})

const emit = defineEmits<{
  saved: [pet: AdoptionPet]
  cancel: []
}>()

const petsStore = usePetsStore()
const isEditMode = computed(() => props.pet !== null)

const { defineField, errors, handleSubmit, isSubmitting, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(petListingSchema),
  initialValues: getPetListingInitialValues(props.pet),
})

// Validate on blur and on submit, not on every keystroke.
const fieldConfig = { validateOnModelUpdate: false }
const [name, nameAttrs] = defineField('name', fieldConfig)
const [breed, breedAttrs] = defineField('breed', fieldConfig)
const [age, ageAttrs] = defineField('age', fieldConfig)
const [city, cityAttrs] = defineField('city', fieldConfig)
const [status] = defineField('status')
const [notes, notesAttrs] = defineField('notes', fieldConfig)

const FIELD_ORDER = ['name', 'breed', 'age', 'city', 'status', 'notes'] as const

const id = useId()
const fieldId = (field: string) => `${id}-${field}`
const errorId = (field: string) => `${id}-${field}-error`

/** True when the form has changes that are not saved yet. Used by the unsaved-changes guard. */
const isDirty = computed(() => meta.value.dirty)

// The same form can be reused for another pet (e.g. one dialog for every card).
watch(
  () => props.pet?.id,
  () => resetForm({ values: getPetListingInitialValues(props.pet) }),
)

function onStatusChange(value: unknown): void {
  if (PET_STATUS_OPTIONS.some((option) => option.value === value)) {
    status.value = value as PetStatus
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const onSubmit = handleSubmit(
  async (values) => {
    await wait(props.saveDelay)

    if (props.pet) {
      const updated = petsStore.updatePet(props.pet.id, values)
      if (!updated) {
        toast.error('This listing no longer exists')
        return
      }
      resetForm({ values: getPetListingInitialValues(updated) })
      toast.success('Changes saved', { description: updated.name })
      emit('saved', updated)
      return
    }

    const created = petsStore.createPet(values)
    resetForm()
    toast.success('Listing created', { description: created.name })
    emit('saved', created)
  },
  ({ errors: invalidFields }) => {
    // Move keyboard focus to the first field (in form order) that needs fixing.
    const firstInvalid = FIELD_ORDER.find((field) => invalidFields[field])
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus()
    }
  },
)

defineExpose({ isDirty, reset: () => resetForm() })
</script>

<template>
  <form class="grid gap-4 sm:grid-cols-2" novalidate :aria-busy="isSubmitting" @submit="onSubmit">
    <div class="grid gap-2">
      <Label :for="fieldId('name')">Name</Label>
      <Input
        :id="fieldId('name')"
        v-model="name"
        v-bind="nameAttrs"
        name="name"
        autocomplete="off"
        placeholder="Milo"
        :aria-invalid="!!errors.name || undefined"
        :aria-describedby="errors.name ? errorId('name') : undefined"
      />
      <p v-if="errors.name" :id="errorId('name')" class="text-sm text-destructive">
        {{ errors.name }}
      </p>
    </div>

    <div class="grid gap-2">
      <Label :for="fieldId('breed')">Breed</Label>
      <Input
        :id="fieldId('breed')"
        v-model="breed"
        v-bind="breedAttrs"
        name="breed"
        autocomplete="off"
        placeholder="Golden Retriever"
        :aria-invalid="!!errors.breed || undefined"
        :aria-describedby="errors.breed ? errorId('breed') : undefined"
      />
      <p v-if="errors.breed" :id="errorId('breed')" class="text-sm text-destructive">
        {{ errors.breed }}
      </p>
    </div>

    <div class="grid gap-2">
      <Label :for="fieldId('age')">Age</Label>
      <Input
        :id="fieldId('age')"
        v-model="age"
        v-bind="ageAttrs"
        name="age"
        autocomplete="off"
        placeholder="2 years"
        :aria-invalid="!!errors.age || undefined"
        :aria-describedby="errors.age ? errorId('age') : undefined"
      />
      <p v-if="errors.age" :id="errorId('age')" class="text-sm text-destructive">
        {{ errors.age }}
      </p>
    </div>

    <div class="grid gap-2">
      <Label :for="fieldId('city')">City</Label>
      <Input
        :id="fieldId('city')"
        v-model="city"
        v-bind="cityAttrs"
        name="city"
        autocomplete="address-level2"
        placeholder="Kyiv"
        :aria-invalid="!!errors.city || undefined"
        :aria-describedby="errors.city ? errorId('city') : undefined"
      />
      <p v-if="errors.city" :id="errorId('city')" class="text-sm text-destructive">
        {{ errors.city }}
      </p>
    </div>

    <div class="grid gap-2 sm:col-span-2">
      <Label :for="fieldId('status')">Status</Label>
      <Select :model-value="status" name="status" @update:model-value="onStatusChange">
        <SelectTrigger
          :id="fieldId('status')"
          class="w-full sm:w-56"
          :aria-invalid="!!errors.status || undefined"
          :aria-describedby="errors.status ? errorId('status') : undefined"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in PET_STATUS_OPTIONS"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
      <p v-if="errors.status" :id="errorId('status')" class="text-sm text-destructive">
        {{ errors.status }}
      </p>
    </div>

    <div class="grid gap-2 sm:col-span-2">
      <div class="flex items-baseline justify-between gap-2">
        <Label :for="fieldId('notes')">Notes</Label>
        <span class="text-xs text-muted-foreground tabular-nums" aria-hidden="true">
          {{ notes?.length ?? 0 }}/{{ NOTES_MAX_LENGTH }}
        </span>
      </div>
      <Textarea
        :id="fieldId('notes')"
        v-model="notes"
        v-bind="notesAttrs"
        name="notes"
        rows="4"
        placeholder="Temperament, health, what kind of home suits this pet..."
        :aria-invalid="!!errors.notes || undefined"
        :aria-describedby="errors.notes ? errorId('notes') : undefined"
      />
      <p v-if="errors.notes" :id="errorId('notes')" class="text-sm text-destructive">
        {{ errors.notes }}
      </p>
    </div>

    <div class="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
      <Button type="button" variant="outline" :disabled="isSubmitting" @click="emit('cancel')">
        Cancel
      </Button>
      <Button type="submit" :disabled="isSubmitting">
        <LoaderCircle v-if="isSubmitting" class="size-4 animate-spin" aria-hidden="true" />
        {{ isEditMode ? 'Save changes' : 'Create listing' }}
      </Button>
    </div>
  </form>
</template>
