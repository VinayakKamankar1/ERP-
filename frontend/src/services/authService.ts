import { apiClient, rootClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import type { ApiResponse } from '@/types/api'
import type { AuthUser, AuthUserResponseData, LoginPayload } from '@/types/auth'

export const authService = {
  async fetchCsrfCookie(): Promise<void> {
    await rootClient.get(API_ENDPOINTS.CSRF_COOKIE)
  },

  async login(payload: LoginPayload): Promise<AuthUser> {
    await this.fetchCsrfCookie()
    const response = await apiClient.post<ApiResponse<AuthUserResponseData>>(
      API_ENDPOINTS.LOGIN,
      payload,
    )
    return response.data.data.user
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<ApiResponse<AuthUserResponseData>>(
      API_ENDPOINTS.USER,
    )
    return response.data.data.user
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.LOGOUT)
  },
}
