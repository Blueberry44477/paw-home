import axios, { AxiosError } from 'axios'

import { API_BASE_URL } from '@/shared/config'

import { ApiError } from './apiError'

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    Accept: 'application/json',
  },
})

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError) {
      const status = error.response?.status
      const message =
        status !== undefined
          ? `HTTP ${status}: ${error.message}`
          : error.message || 'Network error'

      return Promise.reject(new ApiError(message, status, error.code))
    }

    if (error instanceof Error) {
      return Promise.reject(new ApiError(error.message))
    }

    return Promise.reject(new ApiError('Unknown API error'))
  },
)
