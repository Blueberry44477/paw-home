export interface JsonApiRangeDto {
  min: number
  max: number
}

export interface BreedResourceDto {
  id: string
  type: 'breed'
  attributes: {
    name: string
    description: string
    life: JsonApiRangeDto
    male_weight: JsonApiRangeDto
    female_weight: JsonApiRangeDto
    hypoallergenic: boolean
  }
  relationships?: {
    group?: {
      data?: {
        id: string
        type: 'group'
      } | null
    }
  }
}

export interface JsonApiPaginationDto {
  current?: number
  next?: number | null
  last?: number
  records?: number
}

export interface BreedListResponseDto {
  data: BreedResourceDto[]
  meta?: {
    pagination?: JsonApiPaginationDto
  }
}

export interface BreedDetailResponseDto {
  data: BreedResourceDto
}
