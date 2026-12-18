export interface BreedGroupResourceDto {
  id: string
  type: 'group'
  attributes: {
    name: string
  }
  relationships?: {
    breeds?: {
      data?: Array<{
        id: string
        type: 'breed'
      }>
    }
  }
}

export interface BreedGroupListResponseDto {
  data: BreedGroupResourceDto[]
}

export interface BreedGroupDetailResponseDto {
  data: BreedGroupResourceDto
}
