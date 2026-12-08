import { apiClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import type { ApiResponse } from '@/types/api'
import type {
  CreateUserPayload,
  ManagedAccountStatus,
  ManagedUser,
  ResetPasswordPayload,
  UpdateUserPayload,
  UserListFilters,
  UserListResponseData,
} from '@/types/userManagement'

interface SingleUserResponseData {
  user: ManagedUser
}

export const userManagementService = {
  async listUsers(filters: UserListFilters = {}): Promise<UserListResponseData> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      per_page: filters.per_page ?? 10,
    }

    if (filters.search && filters.search.trim() !== '') {
      params.search = filters.search.trim()
    }
    if (filters.role && filters.role !== '') {
      params.role = filters.role
    }
    if (filters.status) {
      params.status = filters.status
    }

    const response = await apiClient.get<ApiResponse<UserListResponseData>>(
      API_ENDPOINTS.SUPER_ADMIN_USERS,
      { params },
    )
    return response.data.data
  },

  async getUser(userId: number | string): Promise<ManagedUser> {
    const response = await apiClient.get<ApiResponse<SingleUserResponseData>>(
      `${API_ENDPOINTS.SUPER_ADMIN_USERS}/${userId}`,
    )
    return response.data.data.user
  },

  async createUser(payload: CreateUserPayload): Promise<ManagedUser> {
    const response = await apiClient.post<ApiResponse<SingleUserResponseData>>(
      API_ENDPOINTS.SUPER_ADMIN_USERS,
      payload,
    )
    return response.data.data.user
  },

  async updateUser(
    userId: number | string,
    payload: UpdateUserPayload,
  ): Promise<ManagedUser> {
    const response = await apiClient.put<ApiResponse<SingleUserResponseData>>(
      `${API_ENDPOINTS.SUPER_ADMIN_USERS}/${userId}`,
      payload,
    )
    return response.data.data.user
  },

  async updateUserStatus(
    userId: number | string,
    status: ManagedAccountStatus,
  ): Promise<ManagedUser> {
    const response = await apiClient.patch<ApiResponse<SingleUserResponseData>>(
      `${API_ENDPOINTS.SUPER_ADMIN_USERS}/${userId}/status`,
      { status },
    )
    return response.data.data.user
  },

  async resetUserPassword(
    userId: number | string,
    payload: ResetPasswordPayload,
  ): Promise<void> {
    await apiClient.patch(
      `${API_ENDPOINTS.SUPER_ADMIN_USERS}/${userId}/password`,
      payload,
    )
  },
}
