export class ApiError extends Error {
  readonly status?: number
  readonly code?: string

  constructor(message: string, status?: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export function isCanceledError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'ERR_CANCELED'
}
