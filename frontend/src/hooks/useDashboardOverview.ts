import { useCallback, useEffect, useState } from 'react'
import { ApiClientError } from '@/api/client'
import { dashboardService } from '@/services/dashboardService'
import type { DashboardOverviewData } from '@/types/dashboard'

interface UseDashboardOverviewState {
  data: DashboardOverviewData | null
  loading: boolean
  refreshing: boolean
  error: string | null
  refresh: () => Promise<void>
}

export function useDashboardOverview(): UseDashboardOverviewState {
  const [data, setData] = useState<DashboardOverviewData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [refreshing, setRefreshing] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const loadOverview = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const overview = await dashboardService.getOverview()
      setData(overview)
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load dashboard overview statistics.'
      setError(message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadOverview(false)
  }, [loadOverview])

  const refresh = useCallback(async () => {
    await loadOverview(true)
  }, [loadOverview])

  return { data, loading, refreshing, error, refresh }
}
