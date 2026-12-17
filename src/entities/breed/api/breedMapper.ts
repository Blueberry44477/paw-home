import type { PaginationMeta } from '@/shared/api'

import type { Breed } from '../model/types'
import type { BreedResourceDto, JsonApiPaginationDto } from './dto'

export function mapBreedDtoToModel(dto: BreedResourceDto): Breed {
  const { attributes, relationships } = dto

  return {
    id: dto.id,
    name: attributes.name,
    description: attributes.description,
    lifeExpectancy: {
      min: attributes.life.min,
      max: attributes.life.max,
    },
    maleWeight: {
      min: attributes.male_weight.min,
      max: attributes.male_weight.max,
    },
    femaleWeight: {
      min: attributes.female_weight.min,
      max: attributes.female_weight.max,
    },
    hypoallergenic: attributes.hypoallergenic,
    groupId: relationships?.group?.data?.id ?? null,
  }
}

export function mapPaginationDtoToMeta(
  dto: JsonApiPaginationDto | undefined,
  fallbackPage: number,
  fallbackCount: number,
): PaginationMeta {
  const currentPage = dto?.current ?? fallbackPage
  const lastPage = dto?.last ?? currentPage
  const nextPage = dto?.next ?? (currentPage < lastPage ? currentPage + 1 : null)
  const totalRecords = dto?.records ?? fallbackCount

  return {
    currentPage,
    lastPage,
    nextPage,
    totalRecords,
  }
}
