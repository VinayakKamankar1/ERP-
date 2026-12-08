import type { PaginationMeta } from '@/types/userManagement'

export const ADMISSION_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Documents Pending',
  'Approved',
  'Rejected',
  'Enrolled',
] as const

export type AdmissionStatus = (typeof ADMISSION_STATUSES)[number]

export const ADMISSION_DOCUMENT_TYPES = [
  'Photograph',
  'Identity Proof',
  'Birth Certificate',
  '10th Marksheet',
  '12th Marksheet',
  'Transfer Certificate',
  'Migration Certificate',
  'Category Certificate',
  'Income Certificate',
  'Other',
] as const

export type AdmissionDocumentType = (typeof ADMISSION_DOCUMENT_TYPES)[number]

export type DocumentVerificationStatus = 'Pending' | 'Verified' | 'Rejected'

export const GENDERS = ['Male', 'Female', 'Other'] as const
export type Gender = (typeof GENDERS)[number]

export const ALLOWED_STATUS_TRANSITIONS: Record<
  AdmissionStatus,
  AdmissionStatus[]
> = {
  Draft: ['Submitted'],
  Submitted: ['Under Review', 'Documents Pending', 'Approved', 'Rejected'],
  'Under Review': ['Documents Pending', 'Approved', 'Rejected'],
  'Documents Pending': ['Under Review', 'Approved', 'Rejected'],
  Approved: ['Enrolled', 'Rejected'],
  Rejected: [],
  Enrolled: [],
}

export interface AdmissionOverviewStats {
  total: number
  draft: number
  submitted: number
  under_review: number
  documents_pending: number
  approved: number
  rejected: number
  enrolled: number
}

export interface AdmissionDocument {
  id: number
  admission_application_id: number
  document_type: AdmissionDocumentType
  original_file_name: string
  mime_type: string | null
  file_size: number | null
  uploaded_at: string | null
  uploaded_by: number | null
  verification_status: DocumentVerificationStatus
  verification_remarks: string | null
  verified_by: number | null
  verified_at: string | null
  download_url: string
}

export interface AdmissionStatusHistoryItem {
  id: number
  admission_application_id: number
  previous_status: AdmissionStatus | null
  new_status: AdmissionStatus
  remarks: string | null
  changed_by: number
  changed_by_user?: {
    id: number
    name: string
  }
  changed_at: string | null
}

export interface AdmissionApplication {
  id: number
  application_number: string
  applicant_name: string
  date_of_birth: string
  gender: Gender
  email: string
  mobile_number: string
  address: string
  state: string
  city: string
  previous_qualification: string
  previous_institution: string
  previous_score: string
  applied_academic_year: string
  applied_department: string
  applied_course: string
  application_date: string
  status: AdmissionStatus
  remarks: string | null
  created_by: number
  updated_by: number | null
  created_at: string | null
  updated_at: string | null
  documents?: AdmissionDocument[]
  status_histories?: AdmissionStatusHistoryItem[]
}

export interface AdmissionListFilters {
  search?: string
  academic_year?: string
  department?: string
  course?: string
  status?: '' | AdmissionStatus
  page?: number
  per_page?: number
}

export interface AdmissionListResponseData {
  applications: AdmissionApplication[]
  meta: PaginationMeta
}

export interface AdmissionFormPayload {
  applicant_name: string
  date_of_birth: string
  gender: Gender
  email: string
  mobile_number: string
  address: string
  state: string
  city: string
  previous_qualification: string
  previous_institution: string
  previous_score: number
  applied_academic_year: string
  applied_department: string
  applied_course: string
  remarks?: string | null
}
