import { describe, expect, it } from 'vitest'

import type { Breed } from '@/entities/breed'

import { ALL_GROUPS, filterBreedsByGroup } from '..'

function breed(name: string, groupId: string | null): Breed {
  return {
    id: name.toLowerCase(),
    name,
    description: '',
    lifeExpectancy: { min: 10, max: 12 },
    maleWeight: { min: 10, max: 20 },
    femaleWeight: { min: 10, max: 20 },
    hypoallergenic: false,
    groupId,
  }
}

const breeds = [
  breed('Afghan Hound', 'hound'),
  breed('Beagle', 'hound'),
  breed('Pug', 'toy'),
  breed('Mystery Dog', null),
]

describe('filterBreedsByGroup', () => {
  it('keeps every breed for ALL_GROUPS or an empty id', () => {
    expect(filterBreedsByGroup(breeds, ALL_GROUPS)).toHaveLength(4)
    expect(filterBreedsByGroup(breeds, '')).toHaveLength(4)
  })

  it('keeps only breeds of the selected group', () => {
    expect(filterBreedsByGroup(breeds, 'hound').map((b) => b.name)).toEqual([
      'Afghan Hound',
      'Beagle',
    ])
  })

  it('returns an empty list for an unknown group', () => {
    expect(filterBreedsByGroup(breeds, 'missing')).toEqual([])
  })
})
