import type { AdoptionPet } from '@/entities/pet'

export const PET_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'pending', label: 'Pending' },
] as const

export type PetFilter = (typeof PET_FILTERS)[number]['value']

export const DEFAULT_PET_FILTER: PetFilter = 'all'

/** Guards values that come from the URL, where anything can be typed. */
export function isPetFilter(value: unknown): value is PetFilter {
  return PET_FILTERS.some((filter) => filter.value === value)
}

export function filterPets(pets: readonly AdoptionPet[], filter: PetFilter): AdoptionPet[] {
  if (filter === 'all') {
    return [...pets]
  }
  return pets.filter((pet) => pet.status === filter)
}

export function countPetsByFilter(pets: readonly AdoptionPet[]): Record<PetFilter, number> {
  return {
    all: pets.length,
    available: pets.filter((pet) => pet.status === 'available').length,
    pending: pets.filter((pet) => pet.status === 'pending').length,
  }
}

/** Text the application form gets as `?target=`, e.g. "Milo (Golden Retriever)". */
export function adoptionTarget(pet: Pick<AdoptionPet, 'name' | 'breed'>): string {
  return `${pet.name} (${pet.breed})`
}
