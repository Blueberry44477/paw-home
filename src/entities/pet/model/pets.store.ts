import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { AdoptionPet, CreatePetInput, UpdatePetInput } from './types'

const INITIAL_PETS: AdoptionPet[] = [
  {
    id: 'pet-seed-1',
    name: 'Milo',
    breed: 'Golden Retriever',
    age: '2 years',
    city: 'Kyiv',
    status: 'available',
    notes: 'Vaccinated, loves children and long morning walks in the park.',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'pet-seed-2',
    name: 'Luna',
    breed: 'Pembroke Welsh Corgi',
    age: '1.5 years',
    city: 'Lviv',
    status: 'available',
    notes: 'House-trained, friendly with other dogs and calm indoors.',
    createdAt: '2026-12-03T12:30:00.000Z',
  },
  {
    id: 'pet-seed-3',
    name: 'Biscuit',
    breed: 'Beagle',
    age: '3 years',
    city: 'Odesa',
    status: 'pending',
    notes: 'Gentle temperament, loves puzzle toys and cozy evenings.',
    createdAt: '2026-12-05T15:45:00.000Z',
  },
]

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export const usePetsStore = defineStore(
  'pets',
  () => {
    const pets = ref<AdoptionPet[]>(INITIAL_PETS.map((pet) => ({ ...pet })))

    const petsCount = computed(() => pets.value.length)
    const availableCount = computed(
      () => pets.value.filter((pet) => pet.status === 'available').length,
    )

    function getPetById(id: string): AdoptionPet | undefined {
      return pets.value.find((pet) => pet.id === id)
    }

    function createPet(input: CreatePetInput): AdoptionPet {
      const created: AdoptionPet = {
        ...input,
        id: generateId('pet'),
        createdAt: new Date().toISOString(),
      }
      pets.value.unshift(created)
      return created
    }

    function updatePet(id: string, patch: UpdatePetInput): AdoptionPet | null {
      const index = pets.value.findIndex((pet) => pet.id === id)
      if (index === -1) return null

      const current = pets.value[index]
      if (!current) return null

      const updated: AdoptionPet = {
        ...current,
        ...patch,
      }
      pets.value[index] = updated
      return updated
    }

    function deletePet(id: string): boolean {
      const prevLength = pets.value.length
      pets.value = pets.value.filter((pet) => pet.id !== id)
      return pets.value.length < prevLength
    }

    return {
      pets,
      petsCount,
      availableCount,
      getPetById,
      createPet,
      updatePet,
      deletePet,
    }
  },
  {
    persist: {
      pick: ['pets'],
    },
  },
)
