import { describe, expect, it } from 'vitest'

import type { Breed } from '@/entities/breed'

import { isBreedSortOption, sortBreeds } from '..'

function breed(name: string, lifeMax: number, hypoallergenic = false): Breed {
  return {
    id: name.toLowerCase(),
    name,
    description: '',
    lifeExpectancy: { min: lifeMax - 2, max: lifeMax },
    maleWeight: { min: 10, max: 20 },
    femaleWeight: { min: 10, max: 20 },
    hypoallergenic,
    groupId: null,
  }
}

const breeds = [
  breed('Beagle', 15),
  breed('afghan Hound', 14, true),
  breed('Poodle', 18, true),
  breed('Mastiff', 10),
]

const names = (list: Breed[]) => list.map((b) => b.name)

describe('sortBreeds', () => {
  it('sorts by name both ways, ignoring case', () => {
    expect(names(sortBreeds(breeds, 'name-asc'))).toEqual([
      'afghan Hound',
      'Beagle',
      'Mastiff',
      'Poodle',
    ])
    expect(names(sortBreeds(breeds, 'name-desc'))).toEqual([
      'Poodle',
      'Mastiff',
      'Beagle',
      'afghan Hound',
    ])
  })

  it('puts the longest lifespan first', () => {
    expect(names(sortBreeds(breeds, 'lifespan'))).toEqual([
      'Poodle',
      'Beagle',
      'afghan Hound',
      'Mastiff',
    ])
  })

  it('puts hypoallergenic breeds first, then sorts by name', () => {
    expect(names(sortBreeds(breeds, 'hypoallergenic'))).toEqual([
      'afghan Hound',
      'Poodle',
      'Beagle',
      'Mastiff',
    ])
  })

  it('does not change the original list', () => {
    const copy = [...breeds]
    sortBreeds(breeds, 'name-desc')
    expect(breeds).toEqual(copy)
  })
})

describe('isBreedSortOption', () => {
  it('accepts known options and rejects anything else', () => {
    expect(isBreedSortOption('lifespan')).toBe(true)
    expect(isBreedSortOption('price')).toBe(false)
    expect(isBreedSortOption(undefined)).toBe(false)
  })
})
