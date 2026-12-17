export interface PaginationMeta {
  currentPage: number
  lastPage: number
  nextPage: number | null
  totalRecords: number
}

export interface PaginatedResult<T> {
  items: T[]
  pagination: PaginationMeta
}
