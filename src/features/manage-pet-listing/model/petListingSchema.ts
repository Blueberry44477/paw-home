import { z } from 'zod'

import type { AdoptionPet, PetStatus } from '@/entities/pet'

export const PET_STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'pending', label: 'Pending' },
  { value: 'adopted', label: 'Adopted' },
] as const satisfies readonly { value: PetStatus; label: string }[]

const PET_STATUSES = PET_STATUS_OPTIONS.map((option) => option.value) as [PetStatus, ...PetStatus[]]

export const NOTES_MAX_LENGTH = 500

function requiredText(label: string, min: number, max: number) {
  return (
    z
      .string()
      .trim()
      // abort: an empty field gets only "is required", not the length message too
      .min(1, { error: `${label} is required`, abort: true })
      .min(min, `${label} must be at least ${min} characters`)
      .max(max, `${label} must be at most ${max} characters`)
  )
}

export const petListingSchema = z.object({
  name: requiredText('Name', 2, 40),
  breed: requiredText('Breed', 2, 60),
  age: requiredText('Age', 1, 20),
  city: requiredText('City', 2, 40),
  status: z.enum(PET_STATUSES, { error: 'Choose a status' }),
  notes: z
    .string()
    .trim()
    .max(NOTES_MAX_LENGTH, `Notes must be at most ${NOTES_MAX_LENGTH} characters`),
})

export type PetListingValues = z.output<typeof petListingSchema>

/** Form values for a new listing, or for editing an existing pet. */
export function getPetListingInitialValues(pet?: AdoptionPet | null): PetListingValues {
  return {
    name: pet?.name ?? '',
    breed: pet?.breed ?? '',
    age: pet?.age ?? '',
    city: pet?.city ?? '',
    status: pet?.status ?? 'available',
    notes: pet?.notes ?? '',
  }
}
