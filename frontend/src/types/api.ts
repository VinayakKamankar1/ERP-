export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export interface ApiErrorPayload {
  success: false
  message: string
  errors?: Record<string, string[]>
  status?: number
}

export interface DatabaseStatus {
  connected: boolean
  driver: string
  database: string | null
}

export interface HealthStatus {
  status: 'ok' | 'degraded'
  application: string
  environment: string
  laravel_version: string
  php_version: string
  database: DatabaseStatus
  timestamp: string
}
