import type { Breed } from '@/entities/breed'

/** Case-insensitive match by breed name. An empty query returns the list as is. */
export function searchBreeds(breeds: readonly Breed[], query: string): Breed[] {
  const needle = query.trim().toLowerCase()
  if (!needle) {
    return [...breeds]
  }

  return breeds.filter((breed) => breed.name.toLowerCase().includes(needle))
}
