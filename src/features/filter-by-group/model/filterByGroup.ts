import type { Breed } from '@/entities/breed'

/** Select value meaning "no group filter". Reka Select does not allow an empty string value. */
export const ALL_GROUPS = 'all'

export function filterBreedsByGroup(breeds: readonly Breed[], groupId: string): Breed[] {
  if (!groupId || groupId === ALL_GROUPS) {
    return [...breeds]
  }

  return breeds.filter((breed) => breed.groupId === groupId)
}
