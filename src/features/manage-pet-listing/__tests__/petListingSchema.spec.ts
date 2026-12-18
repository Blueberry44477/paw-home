import { describe, expect, it } from 'vitest'

import type { AdoptionPet } from '@/entities/pet'

import { getPetListingInitialValues, NOTES_MAX_LENGTH, petListingSchema } from '..'

const valid = {
  name: 'Milo',
  breed: 'Golden Retriever',
  age: '2 years',
  city: 'Kyiv',
  status: 'available',
  notes: '',
}

function messagesFor(values: Record<string, unknown>) {
  const result = petListingSchema.safeParse(values)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]))
}

describe('petListingSchema', () => {
  it('accepts a valid listing and trims text', () => {
    const result = petListingSchema.parse({ ...valid, name: '  Milo  ', notes: ' Calm ' })

    expect(result.name).toBe('Milo')
    expect(result.notes).toBe('Calm')
  })

  it('reports required fields, counting spaces as empty', () => {
    expect(messagesFor({ ...valid, name: '   ', city: '' })).toEqual({
      name: 'Name is required',
      city: 'City is required',
    })
  })

  it('checks length limits', () => {
    expect(messagesFor({ ...valid, breed: 'X', notes: 'a'.repeat(NOTES_MAX_LENGTH + 1) })).toEqual({
      breed: 'Breed must be at least 2 characters',
      notes: `Notes must be at most ${NOTES_MAX_LENGTH} characters`,
    })
  })

  it('rejects an unknown status', () => {
    expect(messagesFor({ ...valid, status: 'sold' })).toEqual({ status: 'Choose a status' })
  })
})

describe('getPetListingInitialValues', () => {
  it('starts a new listing as available with empty fields', () => {
    expect(getPetListingInitialValues()).toEqual({
      ...valid,
      name: '',
      breed: '',
      age: '',
      city: '',
    })
  })

  it('copies the editable fields of an existing pet', () => {
    const pet: AdoptionPet = {
      ...valid,
      id: 'pet-1',
      status: 'pending',
      createdAt: '2026-12-01T10:00:00.000Z',
    }

    expect(getPetListingInitialValues(pet)).toEqual({ ...valid, status: 'pending' })
  })
})
