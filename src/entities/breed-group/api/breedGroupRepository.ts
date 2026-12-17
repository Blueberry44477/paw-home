import { httpClient } from '@/shared/api'

import type { BreedGroup } from '../model/types'
import { mapBreedGroupDtoToModel } from './breedGroupMapper'
import type { BreedGroupDetailResponseDto, BreedGroupListResponseDto } from './dto'

let groupsCache: BreedGroup[] | null = null

export interface GetBreedGroupsOptions {
  signal?: AbortSignal
  forceRefresh?: boolean
}

export const breedGroupRepository = {
  async getGroups(options: GetBreedGroupsOptions = {}): Promise<BreedGroup[]> {
    if (!options.forceRefresh && groupsCache !== null) {
      return groupsCache
    }

    const { data } = await httpClient.get<BreedGroupListResponseDto>('/groups', {
      params: { 'page[size]': 100 },
      signal: options.signal,
    })

    const groups = data.data.map(mapBreedGroupDtoToModel)
    groupsCache = groups
    return groups
  },

  async getGroupById(id: string, signal?: AbortSignal): Promise<BreedGroup> {
    const { data } = await httpClient.get<BreedGroupDetailResponseDto>(
      `/groups/${encodeURIComponent(id)}`,
      { signal },
    )

    return mapBreedGroupDtoToModel(data.data)
  },

  clearCache(): void {
    groupsCache = null
  },
}
