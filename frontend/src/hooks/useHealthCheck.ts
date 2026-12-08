import { useCallback, useEffect, useState } from 'react'
import { ApiClientError } from '@/api/client'
import { healthService } from '@/services/healthService'
import type { HealthStatus } from '@/types/api'

interface UseHealthCheckState {
  data: HealthStatus | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useHealthCheck(): UseHealthCheckState {
  const [data, setData] = useState<HealthStatus | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHealth = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await healthService.getHealthStatus()
      setData(response.data)
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Failed to verify backend connectivity.'
      setError(message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchHealth()
  }, [fetchHealth])

  return { data, loading, error, refetch: fetchHealth }
}
