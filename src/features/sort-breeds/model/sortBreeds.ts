import type { Breed } from '@/entities/breed'

export const BREED_SORT_OPTIONS = [
  { value: 'name-asc', label: 'Name A-Z' },
  { value: 'name-desc', label: 'Name Z-A' },
  { value: 'lifespan', label: 'Longest lifespan' },
  { value: 'hypoallergenic', label: 'Hypoallergenic first' },
] as const

export type BreedSortOption = (typeof BREED_SORT_OPTIONS)[number]['value']

export const DEFAULT_BREED_SORT: BreedSortOption = 'name-asc'

/** Guards values that come from the URL, where anything can be typed. */
export function isBreedSortOption(value: unknown): value is BreedSortOption {
  return BREED_SORT_OPTIONS.some((option) => option.value === value)
}

function byName(a: Breed, b: Breed): number {
  return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' })
}

/** Returns a sorted copy; ties are broken by name so the order is stable. */
export function sortBreeds(breeds: readonly Breed[], sort: BreedSortOption): Breed[] {
  const sorted = [...breeds]

  switch (sort) {
    case 'name-asc':
      return sorted.sort(byName)
    case 'name-desc':
      return sorted.sort((a, b) => byName(b, a))
    case 'lifespan':
      return sorted.sort(
        (a, b) =>
          b.lifeExpectancy.max - a.lifeExpectancy.max ||
          b.lifeExpectancy.min - a.lifeExpectancy.min ||
          byName(a, b),
      )
    case 'hypoallergenic':
      return sorted.sort(
        (a, b) => Number(b.hypoallergenic) - Number(a.hypoallergenic) || byName(a, b),
      )
  }
}
