export interface NumericRange {
  min: number
  max: number
}

export interface Breed {
  id: string
  name: string
  description: string
  lifeExpectancy: NumericRange
  maleWeight: NumericRange
  femaleWeight: NumericRange
  hypoallergenic: boolean
  groupId: string | null
}

export interface GetBreedsParams {
  page?: number
  pageSize?: number
  signal?: AbortSignal
}
