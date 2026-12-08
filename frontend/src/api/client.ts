import axios, { AxiosError } from 'axios'
import type { ApiErrorPayload } from '@/types/api'

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

export class ApiClientError extends Error {
  public readonly status: number
  public readonly errors?: Record<string, string[]>

  constructor(message: string, status = 500, errors?: Record<string, string[]>) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.errors = errors
  }
}

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  withXSRFToken: true,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

export const rootClient = axios.create({
  baseURL: '/',
  withCredentials: true,
  withXSRFToken: true,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status ?? 0
    const payload = error.response?.data
    const message =
      payload?.message ||
      (status === 0
        ? 'Unable to reach backend API server.'
        : 'An unexpected API error occurred.')

    return Promise.reject(new ApiClientError(message, status, payload?.errors))
  },
)
