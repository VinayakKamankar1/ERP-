import { apiClient } from '@/api/client'
import { API_ENDPOINTS } from '@/api/endpoints'
import type { ApiResponse } from '@/types/api'
import type {
  FacultyAttendanceFilters,
  FacultyAttendanceListResponseData,
  FacultyAttendanceRecord,
  FacultyAttendanceStatus,
  FacultyDepartmentAssignment,
  FacultyFormOptions,
  FacultyFormPayload,
  FacultyListFilters,
  FacultyListResponseData,
  FacultyOverviewStats,
  FacultyProfile,
  FacultySubjectAssignment,
} from '@/types/faculty'
import type { ManagedAccountStatus } from '@/types/userManagement'

interface OverviewResponseData {
  stats: FacultyOverviewStats
}

interface SingleFacultyResponseData {
  faculty: FacultyProfile
}

interface DepartmentAssignmentResponseData {
  assignment: FacultyDepartmentAssignment
}

interface SubjectAssignmentResponseData {
  assignment: FacultySubjectAssignment
}

interface AttendanceResponseData {
  attendance: FacultyAttendanceRecord
}

function buildFacultyFormData(
  payload: FacultyFormPayload,
  photo?: File | null,
): FormData {
  const formData = new FormData()
  if (payload.user_id !== undefined) {
    formData.append('user_id', String(payload.user_id))
  }
  formData.append('employee_code', payload.employee_code)
  formData.append('date_of_birth', payload.date_of_birth)
  formData.append('gender', payload.gender)
  if (payload.mobile_number) {
    formData.append('mobile_number', payload.mobile_number)
  }
  formData.append('address', payload.address)
  formData.append('qualification', payload.qualification)
  formData.append('specialization', payload.specialization)
  formData.append('experience_years', String(payload.experience_years))
  formData.append('date_of_joining', payload.date_of_joining)
  formData.append('employment_type', payload.employment_type)
  formData.append('designation', payload.designation)
  formData.append('status', payload.status)
  formData.append('emergency_contact', payload.emergency_contact)
  if (photo) {
    formData.append('profile_photo', photo)
  }
  return formData
}

export const facultyService = {
  async getOverviewStats(): Promise<FacultyOverviewStats> {
    const response = await apiClient.get<ApiResponse<OverviewResponseData>>(
      API_ENDPOINTS.FACULTY_OVERVIEW,
    )
    return response.data.data.stats
  },

  async getOptions(): Promise<FacultyFormOptions> {
    const response = await apiClient.get<ApiResponse<FacultyFormOptions>>(
      API_ENDPOINTS.FACULTY_OPTIONS,
    )
    return response.data.data
  },

  async listFaculty(
    filters: FacultyListFilters = {},
  ): Promise<FacultyListResponseData> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      per_page: filters.per_page ?? 10,
    }
    if (filters.search?.trim()) params.search = filters.search.trim()
    if (filters.department_id) params.department_id = filters.department_id
    if (filters.designation?.trim()) {
      params.designation = filters.designation.trim()
    }
    if (filters.employment_type) params.employment_type = filters.employment_type
    if (filters.status) params.status = filters.status

    const response = await apiClient.get<ApiResponse<FacultyListResponseData>>(
      API_ENDPOINTS.FACULTY,
      { params },
    )
    return response.data.data
  },

  async getFaculty(id: number | string): Promise<FacultyProfile> {
    const response = await apiClient.get<
      ApiResponse<SingleFacultyResponseData>
    >(`${API_ENDPOINTS.FACULTY}/${id}`)
    return response.data.data.faculty
  },

  async createFaculty(
    payload: FacultyFormPayload,
    photo?: File | null,
  ): Promise<FacultyProfile> {
    if (photo) {
      const formData = buildFacultyFormData(payload, photo)
      const response = await apiClient.post<
        ApiResponse<SingleFacultyResponseData>
      >(API_ENDPOINTS.FACULTY, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return response.data.data.faculty
    }

    const response = await apiClient.post<
      ApiResponse<SingleFacultyResponseData>
    >(API_ENDPOINTS.FACULTY, payload)
    return response.data.data.faculty
  },

  async updateFaculty(
    id: number | string,
    payload: FacultyFormPayload,
    photo?: File | null,
  ): Promise<FacultyProfile> {
    if (photo) {
      const formData = buildFacultyFormData(payload, photo)
      formData.append('_method', 'PUT')
      const response = await apiClient.post<
        ApiResponse<SingleFacultyResponseData>
      >(`${API_ENDPOINTS.FACULTY}/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return response.data.data.faculty
    }

    const response = await apiClient.put<
      ApiResponse<SingleFacultyResponseData>
    >(`${API_ENDPOINTS.FACULTY}/${id}`, payload)
    return response.data.data.faculty
  },

  async updateStatus(
    id: number | string,
    status: ManagedAccountStatus,
  ): Promise<FacultyProfile> {
    const response = await apiClient.patch<
      ApiResponse<SingleFacultyResponseData>
    >(`${API_ENDPOINTS.FACULTY}/${id}/status`, { status })
    return response.data.data.faculty
  },

  async assignDepartment(
    facultyId: number | string,
    data: {
      department_id: number
      is_primary: boolean
      designation?: string | null
    },
  ): Promise<FacultyDepartmentAssignment> {
    const response = await apiClient.post<
      ApiResponse<DepartmentAssignmentResponseData>
    >(`${API_ENDPOINTS.FACULTY}/${facultyId}/departments`, data)
    return response.data.data.assignment
  },

  async assignSubject(
    facultyId: number | string,
    data: {
      subject_id: number
      department_id: number
      academic_year: string
    },
  ): Promise<FacultySubjectAssignment> {
    const response = await apiClient.post<
      ApiResponse<SubjectAssignmentResponseData>
    >(`${API_ENDPOINTS.FACULTY}/${facultyId}/subjects`, data)
    return response.data.data.assignment
  },

  async deactivateSubject(
    facultyId: number | string,
    assignmentId: number | string,
  ): Promise<FacultySubjectAssignment> {
    const response = await apiClient.patch<
      ApiResponse<SubjectAssignmentResponseData>
    >(
      `${API_ENDPOINTS.FACULTY}/${facultyId}/subjects/${assignmentId}/deactivate`,
    )
    return response.data.data.assignment
  },

  async listAllAttendance(
    filters: FacultyAttendanceFilters = {},
  ): Promise<FacultyAttendanceListResponseData> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      per_page: filters.per_page ?? 15,
    }
    if (filters.faculty_id) params.faculty_id = filters.faculty_id
    if (filters.department_id) params.department_id = filters.department_id
    if (filters.from_date) params.from_date = filters.from_date
    if (filters.to_date) params.to_date = filters.to_date
    if (filters.status) params.status = filters.status

    const response = await apiClient.get<
      ApiResponse<FacultyAttendanceListResponseData>
    >(API_ENDPOINTS.FACULTY_ATTENDANCE, { params })
    return response.data.data
  },

  async listFacultyAttendance(
    facultyId: number | string,
    filters: FacultyAttendanceFilters = {},
  ): Promise<FacultyAttendanceListResponseData> {
    const params: Record<string, string | number> = {
      page: filters.page ?? 1,
      per_page: filters.per_page ?? 15,
    }
    if (filters.from_date) params.from_date = filters.from_date
    if (filters.to_date) params.to_date = filters.to_date
    if (filters.status) params.status = filters.status

    const response = await apiClient.get<
      ApiResponse<FacultyAttendanceListResponseData>
    >(`${API_ENDPOINTS.FACULTY}/${facultyId}/attendance`, { params })
    return response.data.data
  },

  async recordAttendance(
    facultyId: number | string,
    data: {
      attendance_date: string
      status: FacultyAttendanceStatus
      check_in_time?: string | null
      check_out_time?: string | null
      remarks?: string | null
    },
  ): Promise<FacultyAttendanceRecord> {
    const response = await apiClient.post<ApiResponse<AttendanceResponseData>>(
      `${API_ENDPOINTS.FACULTY}/${facultyId}/attendance`,
      data,
    )
    return response.data.data.attendance
  },
}
