import type { Gender } from '@/types/admissions'
import type { ManagedAccountStatus, PaginationMeta } from '@/types/userManagement'

export const EMPLOYMENT_TYPES = ['Permanent', 'Contract', 'Visiting'] as const
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number]

export const FACULTY_ATTENDANCE_STATUSES = [
  'Present',
  'Absent',
  'Half Day',
  'Leave',
] as const
export type FacultyAttendanceStatus =
  (typeof FACULTY_ATTENDANCE_STATUSES)[number]

export interface DepartmentSummary {
  id: number
  code: string
  name: string
}

export interface SubjectSummary {
  id: number
  department_id: number
  code: string
  name: string
}

export interface EligibleFacultyUser {
  id: number
  name: string
  email: string
  reference_code: string | null
}

export interface FacultyDropdownItem {
  id: number
  faculty_code: string
  full_name: string
}

export interface FacultyFormOptions {
  eligible_users: EligibleFacultyUser[]
  departments: DepartmentSummary[]
  subjects: SubjectSummary[]
  faculty_list: FacultyDropdownItem[]
}

export interface DepartmentFacultyCount {
  department_id: number
  department_code: string
  department_name: string
  count: number
}

export interface FacultyOverviewStats {
  total: number
  active: number
  inactive: number
  permanent: number
  contract: number
  visiting: number
  department_counts: DepartmentFacultyCount[]
}

export interface FacultyDepartmentAssignment {
  id: number
  faculty_id: number
  department_id: number
  department?: DepartmentSummary
  is_primary: boolean
  designation: string | null
  assigned_from: string
  assigned_to: string | null
  is_active: boolean
  assigned_by: number
}

export interface FacultySubjectAssignment {
  id: number
  faculty_id: number
  subject_id: number
  subject?: { id: number; code: string; name: string }
  department_id: number
  department?: DepartmentSummary
  academic_year: string
  assigned_from: string
  assigned_to: string | null
  is_active: boolean
  assigned_by: number
}

export interface FacultyAttendanceRecord {
  id: number
  faculty_id: number
  faculty_code?: string
  faculty_name?: string | null
  attendance_date: string
  status: FacultyAttendanceStatus
  check_in_time: string | null
  check_out_time: string | null
  remarks: string | null
  recorded_by: number
  recorded_by_user?: { id: number; name: string }
  created_at: string | null
}

export interface FacultyProfile {
  id: number
  faculty_code: string
  user_id: number
  employee_code: string
  full_name: string
  email: string
  account_status?: ManagedAccountStatus
  date_of_birth: string
  gender: Gender
  mobile_number: string | null
  address: string
  qualification: string
  specialization: string
  experience_years: string
  date_of_joining: string
  employment_type: EmploymentType
  designation: string
  status: ManagedAccountStatus
  emergency_contact: string
  has_profile_photo: boolean
  department_assignments?: FacultyDepartmentAssignment[]
  subject_assignments?: FacultySubjectAssignment[]
  created_at: string | null
  updated_at: string | null
}

export interface FacultyListFilters {
  search?: string
  department_id?: string | number
  designation?: string
  employment_type?: '' | EmploymentType
  status?: '' | ManagedAccountStatus
  page?: number
  per_page?: number
}

export interface FacultyAttendanceFilters {
  faculty_id?: string | number
  department_id?: string | number
  from_date?: string
  to_date?: string
  status?: '' | FacultyAttendanceStatus
  page?: number
  per_page?: number
}

export interface FacultyListResponseData {
  faculty: FacultyProfile[]
  meta: PaginationMeta
}

export interface FacultyAttendanceListResponseData {
  attendance: FacultyAttendanceRecord[]
  meta: PaginationMeta
}

export interface FacultyFormPayload {
  user_id?: number
  employee_code: string
  date_of_birth: string
  gender: Gender
  mobile_number?: string | null
  address: string
  qualification: string
  specialization: string
  experience_years: number
  date_of_joining: string
  employment_type: EmploymentType
  designation: string
  status: ManagedAccountStatus
  emergency_contact: string
}
