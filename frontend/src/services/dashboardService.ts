import { apiClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import type { ApiResponse } from '@/types/api'
import type { DashboardOverviewData } from '@/types/dashboard'

export const dashboardService = {
  async getOverview(): Promise<DashboardOverviewData> {
    const response = await apiClient.get<ApiResponse<DashboardOverviewData>>(
      API_ENDPOINTS.SUPER_ADMIN_DASHBOARD_OVERVIEW,
    )
    return response.data.data
  },
}
