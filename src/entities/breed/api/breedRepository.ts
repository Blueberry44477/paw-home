import { httpClient, type PaginatedResult } from '@/shared/api'

import type { Breed, GetBreedsParams } from '../model/types'
import { mapBreedDtoToModel, mapPaginationDtoToMeta } from './breedMapper'
import type { BreedDetailResponseDto, BreedListResponseDto } from './dto'

const DEFAULT_PAGE = 1
const DEFAULT_PAGE_SIZE = 12
const FULL_CATALOG_PAGE_SIZE = 1000

let allBreedsCache: Breed[] | null = null

export interface GetAllBreedsOptions {
  signal?: AbortSignal
  forceRefresh?: boolean
}

export const breedRepository = {
  async getBreeds(params: GetBreedsParams = {}): Promise<PaginatedResult<Breed>> {
    const page = params.page ?? DEFAULT_PAGE
    const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE

    const { data } = await httpClient.get<BreedListResponseDto>('/breeds', {
      params: {
        'page[number]': page,
        'page[size]': pageSize,
      },
      signal: params.signal,
    })

    const items = data.data.map(mapBreedDtoToModel)
    const pagination = mapPaginationDtoToMeta(data.meta?.pagination, page, items.length)

    return { items, pagination }
  },

  async getBreedById(id: string, signal?: AbortSignal): Promise<Breed> {
    const { data } = await httpClient.get<BreedDetailResponseDto>(
      `/breeds/${encodeURIComponent(id)}`,
      { signal },
    )

    return mapBreedDtoToModel(data.data)
  },

  async getAllBreeds(options: GetAllBreedsOptions = {}): Promise<Breed[]> {
    if (!options.forceRefresh && allBreedsCache !== null) {
      return allBreedsCache
    }

    const firstPage = await this.getBreeds({
      page: 1,
      pageSize: FULL_CATALOG_PAGE_SIZE,
      signal: options.signal,
    })

    const allItems = [...firstPage.items]

    if (firstPage.pagination.lastPage > 1) {
      const remainingPages = Array.from(
        { length: firstPage.pagination.lastPage - 1 },
        (_, i) => i + 2,
      )
      const results = await Promise.all(
        remainingPages.map((pageNumber) =>
          this.getBreeds({
            page: pageNumber,
            pageSize: FULL_CATALOG_PAGE_SIZE,
            signal: options.signal,
          }),
        ),
      )
      for (const result of results) {
        allItems.push(...result.items)
      }
    }

    allBreedsCache = allItems
    return allItems
  },

  clearCache(): void {
    allBreedsCache = null
  },
}
