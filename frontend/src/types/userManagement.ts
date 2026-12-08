export const COLLEGE_ROLES = [
  'Principal / Director',
  'HOD',
  'Accountant',
  'Cashier',
  'Teacher / Faculty',
  'Exam Controller',
  'Student',
  'HR / Staff Manager',
] as const

export type CollegeRole = (typeof COLLEGE_ROLES)[number]
export type ManagedAccountStatus = 'active' | 'inactive'

export interface ManagedUser {
  id: number
  reference_code: string | null
  name: string
  email: string
  mobile_number: string | null
  role: string | null
  roles: string[]
  status: ManagedAccountStatus
  email_verified_at: string | null
  last_login_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface UserListFilters {
  search?: string
  role?: string
  status?: '' | ManagedAccountStatus
  page?: number
  per_page?: number
}

export interface UserListResponseData {
  users: ManagedUser[]
  meta: PaginationMeta
}

export interface CreateUserPayload {
  name: string
  email: string
  mobile_number?: string | null
  reference_code?: string | null
  role: CollegeRole
  status: ManagedAccountStatus
  password: string
  password_confirmation: string
}

export interface UpdateUserPayload {
  name: string
  email: string
  mobile_number?: string | null
  reference_code?: string | null
  role: CollegeRole
  status: ManagedAccountStatus
}

export interface ResetPasswordPayload {
  password: string
  password_confirmation: string
}
