import { apiClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import type { ApiResponse, HealthStatus } from '@/types/api'

export const healthService = {
  async getHealthStatus(): Promise<ApiResponse<HealthStatus>> {
    const response = await apiClient.get<ApiResponse<HealthStatus>>(API_ENDPOINTS.HEALTH)
    return response.data
  },
}
