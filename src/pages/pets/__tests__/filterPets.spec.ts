import { describe, expect, it } from 'vitest'

import type { AdoptionPet, PetStatus } from '@/entities/pet'

import { adoptionTarget, countPetsByFilter, filterPets, isPetFilter } from '../model/filterPets'

function pet(name: string, status: PetStatus): AdoptionPet {
  return {
    id: name.toLowerCase(),
    name,
    breed: 'Beagle',
    age: '2 years',
    city: 'Kyiv',
    status,
    notes: '',
    createdAt: '2026-12-01T10:00:00.000Z',
  }
}

const pets = [pet('Milo', 'available'), pet('Luna', 'pending'), pet('Rex', 'adopted')]

describe('filterPets', () => {
  it('keeps every pet for "all", adopted ones included', () => {
    expect(filterPets(pets, 'all').map((p) => p.name)).toEqual(['Milo', 'Luna', 'Rex'])
  })

  it('keeps only pets with the chosen status', () => {
    expect(filterPets(pets, 'available').map((p) => p.name)).toEqual(['Milo'])
    expect(filterPets(pets, 'pending').map((p) => p.name)).toEqual(['Luna'])
  })

  it('counts pets for every filter', () => {
    expect(countPetsByFilter(pets)).toEqual({ all: 3, available: 1, pending: 1 })
  })
})

describe('isPetFilter', () => {
  it('accepts known filters and rejects anything else from the URL', () => {
    expect(isPetFilter('pending')).toBe(true)
    expect(isPetFilter('adopted')).toBe(false)
    expect(isPetFilter(undefined)).toBe(false)
  })
})

describe('adoptionTarget', () => {
  it('formats the pet the same way applications show it', () => {
    expect(adoptionTarget(pets[0]!)).toBe('Milo (Beagle)')
  })
})
