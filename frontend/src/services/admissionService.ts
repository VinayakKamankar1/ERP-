import { apiClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import type { ApiResponse } from '@/types/api'
import type {
  AdmissionApplication,
  AdmissionDocument,
  AdmissionDocumentType,
  AdmissionFormPayload,
  AdmissionListFilters,
  AdmissionListResponseData,
  AdmissionOverviewStats,
  AdmissionStatus,
} from '@/types/admissions'

interface OverviewResponseData {
  stats: AdmissionOverviewStats
}

interface SingleApplicationResponseData {
  application: AdmissionApplication
}

interface SingleDocumentResponseData {
  document: AdmissionDocument
}

export const admissionService = {
  async getOverviewStats(): Promise<AdmissionOverviewStats> {
    const response = await apiClient.get<ApiResponse<OverviewResponseData>>(
      API_ENDPOINTS.ADMISSIONS_OVERVIEW,
    )
    return response.data.data.stats
  },

  async listApplications(
    filters: AdmissionListFilters = {},
  ): Promise<AdmissionListResponseData> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      per_page: filters.per_page ?? 10,
    }

    if (filters.search?.trim()) params.search = filters.search.trim()
    if (filters.academic_year?.trim()) {
      params.academic_year = filters.academic_year.trim()
    }
    if (filters.department?.trim()) params.department = filters.department.trim()
    if (filters.course?.trim()) params.course = filters.course.trim()
    if (filters.status) params.status = filters.status

    const response = await apiClient.get<
      ApiResponse<AdmissionListResponseData>
    >(API_ENDPOINTS.ADMISSIONS, { params })
    return response.data.data
  },

  async getApplication(id: number | string): Promise<AdmissionApplication> {
    const response = await apiClient.get<
      ApiResponse<SingleApplicationResponseData>
    >(`${API_ENDPOINTS.ADMISSIONS}/${id}`)
    return response.data.data.application
  },

  async createApplication(
    payload: AdmissionFormPayload,
  ): Promise<AdmissionApplication> {
    const response = await apiClient.post<
      ApiResponse<SingleApplicationResponseData>
    >(API_ENDPOINTS.ADMISSIONS, payload)
    return response.data.data.application
  },

  async updateApplication(
    id: number | string,
    payload: AdmissionFormPayload,
  ): Promise<AdmissionApplication> {
    const response = await apiClient.put<
      ApiResponse<SingleApplicationResponseData>
    >(`${API_ENDPOINTS.ADMISSIONS}/${id}`, payload)
    return response.data.data.application
  },

  async submitApplication(
    id: number | string,
    remarks?: string | null,
  ): Promise<AdmissionApplication> {
    const response = await apiClient.post<
      ApiResponse<SingleApplicationResponseData>
    >(`${API_ENDPOINTS.ADMISSIONS}/${id}/submit`, {
      remarks: remarks ?? null,
    })
    return response.data.data.application
  },

  async changeStatus(
    id: number | string,
    status: AdmissionStatus,
    remarks?: string | null,
  ): Promise<AdmissionApplication> {
    const response = await apiClient.patch<
      ApiResponse<SingleApplicationResponseData>
    >(`${API_ENDPOINTS.ADMISSIONS}/${id}/status`, {
      status,
      remarks: remarks ?? null,
    })
    return response.data.data.application
  },

  async uploadDocument(
    applicationId: number | string,
    documentType: AdmissionDocumentType,
    file: File,
  ): Promise<AdmissionDocument> {
    const formData = new FormData()
    formData.append('document_type', documentType)
    formData.append('document', file)

    const response = await apiClient.post<
      ApiResponse<SingleDocumentResponseData>
    >(`${API_ENDPOINTS.ADMISSIONS}/${applicationId}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data.data.document
  },

  async verifyDocument(
    applicationId: number | string,
    documentId: number | string,
    verificationStatus: 'Verified' | 'Rejected',
    verificationRemarks?: string | null,
  ): Promise<AdmissionDocument> {
    const response = await apiClient.patch<
      ApiResponse<SingleDocumentResponseData>
    >(
      `${API_ENDPOINTS.ADMISSIONS}/${applicationId}/documents/${documentId}/verify`,
      {
        verification_status: verificationStatus,
        verification_remarks: verificationRemarks ?? null,
      },
    )
    return response.data.data.document
  },
}
