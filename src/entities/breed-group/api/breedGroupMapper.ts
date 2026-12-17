import type { BreedGroup } from '../model/types'
import type { BreedGroupResourceDto } from './dto'

export function mapBreedGroupDtoToModel(dto: BreedGroupResourceDto): BreedGroup {
  return {
    id: dto.id,
    name: dto.attributes.name,
    breedIds: dto.relationships?.breeds?.data?.map((item) => item.id) ?? [],
  }
}
