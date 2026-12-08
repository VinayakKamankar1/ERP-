import { useState, type ChangeEvent, type FormEvent } from 'react'
import { FileText, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { AdmissionStatusBadge } from '@/components/admissions/AdmissionStatusBadge'
import {
  ADMISSION_DOCUMENT_TYPES,
  GENDERS,
  type AdmissionApplication,
  type AdmissionDocument,
  type AdmissionDocumentType,
  type AdmissionFormPayload,
  type Gender,
} from '@/types/admissions'

export interface QueuedAdmissionDocument {
  id: string
  documentType: AdmissionDocumentType
  file: File
}

interface AdmissionFormProps {
  mode: 'create' | 'edit'
  initialApplication?: AdmissionApplication
  existingDocuments?: AdmissionDocument[]
  canSubmit?: boolean
  canUploadDocuments?: boolean
  submitting?: boolean
  serverErrors?: Record<string, string[]>
  serverMessage?: string | null
  onSaveDraft: (
    payload: AdmissionFormPayload,
    queuedDocs: QueuedAdmissionDocument[],
  ) => Promise<void>
  onSubmitApplication?: (
    payload: AdmissionFormPayload,
    queuedDocs: QueuedAdmissionDocument[],
  ) => Promise<void>
  onCancel: () => void
}

interface FormErrors {
  applicant_name?: string
  date_of_birth?: string
  gender?: string
  email?: string
  mobile_number?: string
  address?: string
  city?: string
  state?: string
  previous_qualification?: string
  previous_institution?: string
  previous_score?: string
  applied_academic_year?: string
  applied_department?: string
  applied_course?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MOBILE_PATTERN = /^\+?[0-9]{7,15}$/
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
]
const MAX_FILE_BYTES = 5 * 1024 * 1024

export function AdmissionForm({
  mode,
  initialApplication,
  existingDocuments = [],
  canSubmit = true,
  canUploadDocuments = true,
  submitting = false,
  serverErrors,
  serverMessage,
  onSaveDraft,
  onSubmitApplication,
  onCancel,
}: AdmissionFormProps) {
  const [applicantName, setApplicantName] = useState(
    initialApplication?.applicant_name ?? '',
  )
  const [dateOfBirth, setDateOfBirth] = useState(
    initialApplication?.date_of_birth ?? '',
  )
  const [gender, setGender] = useState<Gender>(
    initialApplication?.gender ?? 'Male',
  )
  const [email, setEmail] = useState(initialApplication?.email ?? '')
  const [mobileNumber, setMobileNumber] = useState(
    initialApplication?.mobile_number ?? '',
  )
  const [address, setAddress] = useState(initialApplication?.address ?? '')
  const [city, setCity] = useState(initialApplication?.city ?? '')
  const [state, setState] = useState(initialApplication?.state ?? '')

  const [previousQualification, setPreviousQualification] = useState(
    initialApplication?.previous_qualification ?? '',
  )
  const [previousInstitution, setPreviousInstitution] = useState(
    initialApplication?.previous_institution ?? '',
  )
  const [previousScore, setPreviousScore] = useState(
    initialApplication?.previous_score ?? '',
  )
  const [appliedAcademicYear, setAppliedAcademicYear] = useState(
    initialApplication?.applied_academic_year ?? '',
  )
  const [appliedDepartment, setAppliedDepartment] = useState(
    initialApplication?.applied_department ?? '',
  )
  const [appliedCourse, setAppliedCourse] = useState(
    initialApplication?.applied_course ?? '',
  )
  const [remarks, setRemarks] = useState(initialApplication?.remarks ?? '')

  const [selectedDocType, setSelectedDocType] =
    useState<AdmissionDocumentType>('12th Marksheet')
  const [queuedDocs, setQueuedDocs] = useState<QueuedAdmissionDocument[]>([])
  const [docError, setDocError] = useState<string | null>(null)
  const [clientErrors, setClientErrors] = useState<FormErrors>({})

  const mergedErrors: FormErrors = {
    applicant_name:
      clientErrors.applicant_name ?? serverErrors?.applicant_name?.[0],
    date_of_birth:
      clientErrors.date_of_birth ?? serverErrors?.date_of_birth?.[0],
    gender: clientErrors.gender ?? serverErrors?.gender?.[0],
    email: clientErrors.email ?? serverErrors?.email?.[0],
    mobile_number:
      clientErrors.mobile_number ?? serverErrors?.mobile_number?.[0],
    address: clientErrors.address ?? serverErrors?.address?.[0],
    city: clientErrors.city ?? serverErrors?.city?.[0],
    state: clientErrors.state ?? serverErrors?.state?.[0],
    previous_qualification:
      clientErrors.previous_qualification ??
      serverErrors?.previous_qualification?.[0],
    previous_institution:
      clientErrors.previous_institution ??
      serverErrors?.previous_institution?.[0],
    previous_score:
      clientErrors.previous_score ?? serverErrors?.previous_score?.[0],
    applied_academic_year:
      clientErrors.applied_academic_year ??
      serverErrors?.applied_academic_year?.[0],
    applied_department:
      clientErrors.applied_department ?? serverErrors?.applied_department?.[0],
    applied_course:
      clientErrors.applied_course ?? serverErrors?.applied_course?.[0],
  }

  const validate = (): FormErrors => {
    const errors: FormErrors = {}

    if (applicantName.trim().length < 2) {
      errors.applicant_name = 'Full name is required (min 2 characters).'
    }
    if (!dateOfBirth) {
      errors.date_of_birth = 'Date of birth is required.'
    }
    if (!GENDERS.includes(gender)) {
      errors.gender = 'Please select a valid gender.'
    }
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }
    if (!mobileNumber.trim() || !MOBILE_PATTERN.test(mobileNumber.trim())) {
      errors.mobile_number = 'Mobile number must be 7 to 15 digits.'
    }
    if (!address.trim()) errors.address = 'Address is required.'
    if (!city.trim()) errors.city = 'City is required.'
    if (!state.trim()) errors.state = 'State is required.'
    if (!previousQualification.trim()) {
      errors.previous_qualification = 'Previous qualification is required.'
    }
    if (!previousInstitution.trim()) {
      errors.previous_institution = 'Previous institution is required.'
    }

    const numericScore = Number(previousScore)
    if (
      previousScore.trim() === '' ||
      Number.isNaN(numericScore) ||
      numericScore < 0 ||
      numericScore > 100
    ) {
      errors.previous_score = 'Enter a valid score between 0 and 100.'
    }

    if (!appliedAcademicYear.trim()) {
      errors.applied_academic_year = 'Academic year is required.'
    }
    if (!appliedDepartment.trim()) {
      errors.applied_department = 'Department is required.'
    }
    if (!appliedCourse.trim()) {
      errors.applied_course = 'Course is required.'
    }

    return errors
  }

  const buildPayload = (): AdmissionFormPayload => ({
    applicant_name: applicantName.trim(),
    date_of_birth: dateOfBirth,
    gender,
    email: email.trim().toLowerCase(),
    mobile_number: mobileNumber.trim(),
    address: address.trim(),
    city: city.trim(),
    state: state.trim(),
    previous_qualification: previousQualification.trim(),
    previous_institution: previousInstitution.trim(),
    previous_score: Number(previousScore),
    applied_academic_year: appliedAcademicYear.trim(),
    applied_department: appliedDepartment.trim(),
    applied_course: appliedCourse.trim(),
    remarks: remarks.trim() !== '' ? remarks.trim() : null,
  })

  const handleFileSelected = (event: ChangeEvent<HTMLInputElement>) => {
    setDocError(null)
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
      setDocError('Only PDF, JPG, and PNG files are allowed.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setDocError('Document file size must not exceed 5 MB.')
      return
    }

    setQueuedDocs((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        documentType: selectedDocType,
        file,
      },
    ])
  }

  const handleRemoveQueuedDoc = (docId: string) => {
    setQueuedDocs((prev) => prev.filter((item) => item.id !== docId))
  }

  const handleAction = async (
    action: 'draft' | 'submit',
    event?: FormEvent<HTMLFormElement>,
  ) => {
    event?.preventDefault()
    const errors = validate()
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    const payload = buildPayload()
    if (action === 'submit' && onSubmitApplication) {
      await onSubmitApplication(payload, queuedDocs)
    } else {
      await onSaveDraft(payload, queuedDocs)
    }
  }

  const showSubmitAction =
    canSubmit &&
    Boolean(onSubmitApplication) &&
    (mode === 'create' || initialApplication?.status === 'Draft')

  return (
    <form
      onSubmit={(e) => void handleAction('draft', e)}
      noValidate
      className="space-y-8"
    >
      {serverMessage && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm font-normal"
        >
          {serverMessage}
        </div>
      )}

      {/* Section A – Personal Information */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
          Section A – Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="adm-name" className="text-sm text-[#1b263b]">
              Full Name <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-name"
              type="text"
              value={applicantName}
              onChange={(e) => {
                setApplicantName(e.target.value)
                setClientErrors((p) => ({ ...p, applicant_name: undefined }))
              }}
              placeholder="Applicant full name"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.applicant_name && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.applicant_name}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-dob" className="text-sm text-[#1b263b]">
              Date of Birth <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => {
                setDateOfBirth(e.target.value)
                setClientErrors((p) => ({ ...p, date_of_birth: undefined }))
              }}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.date_of_birth && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.date_of_birth}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-gender" className="text-sm text-[#1b263b]">
              Gender <span className="text-[#8f5048]">*</span>
            </label>
            <select
              id="adm-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            {mergedErrors.gender && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.gender}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-email" className="text-sm text-[#1b263b]">
              Email Address <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setClientErrors((p) => ({ ...p, email: undefined }))
              }}
              placeholder="applicant@example.com"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.email && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-mobile" className="text-sm text-[#1b263b]">
              Mobile Number <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-mobile"
              type="tel"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value)
                setClientErrors((p) => ({ ...p, mobile_number: undefined }))
              }}
              placeholder="+919876543210"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.mobile_number && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.mobile_number}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-city" className="text-sm text-[#1b263b]">
              City <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-city"
              type="text"
              value={city}
              onChange={(e) => {
                setCity(e.target.value)
                setClientErrors((p) => ({ ...p, city: undefined }))
              }}
              placeholder="City"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.city && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.city}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-state" className="text-sm text-[#1b263b]">
              State <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-state"
              type="text"
              value={state}
              onChange={(e) => {
                setState(e.target.value)
                setClientErrors((p) => ({ ...p, state: undefined }))
              }}
              placeholder="State"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.state && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.state}
              </p>
            )}
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="adm-address" className="text-sm text-[#1b263b]">
              Address <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-address"
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value)
                setClientErrors((p) => ({ ...p, address: undefined }))
              }}
              placeholder="Street address"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.address && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.address}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section B – Academic Information */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
          Section B – Academic Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="adm-qual" className="text-sm text-[#1b263b]">
              Previous Qualification <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-qual"
              type="text"
              value={previousQualification}
              onChange={(e) => {
                setPreviousQualification(e.target.value)
                setClientErrors((p) => ({
                  ...p,
                  previous_qualification: undefined,
                }))
              }}
              placeholder="e.g. 12th Science"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.previous_qualification && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.previous_qualification}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-inst" className="text-sm text-[#1b263b]">
              Previous Institution <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-inst"
              type="text"
              value={previousInstitution}
              onChange={(e) => {
                setPreviousInstitution(e.target.value)
                setClientErrors((p) => ({
                  ...p,
                  previous_institution: undefined,
                }))
              }}
              placeholder="School / Junior College name"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.previous_institution && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.previous_institution}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-score" className="text-sm text-[#1b263b]">
              Previous Percentage / CGPA{' '}
              <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-score"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={previousScore}
              onChange={(e) => {
                setPreviousScore(e.target.value)
                setClientErrors((p) => ({ ...p, previous_score: undefined }))
              }}
              placeholder="e.g. 88.50"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.previous_score && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.previous_score}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-year" className="text-sm text-[#1b263b]">
              Applied Academic Year <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-year"
              type="text"
              value={appliedAcademicYear}
              onChange={(e) => {
                setAppliedAcademicYear(e.target.value)
                setClientErrors((p) => ({
                  ...p,
                  applied_academic_year: undefined,
                }))
              }}
              placeholder="e.g. 2026-2027"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.applied_academic_year && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.applied_academic_year}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-dept" className="text-sm text-[#1b263b]">
              Department <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-dept"
              type="text"
              value={appliedDepartment}
              onChange={(e) => {
                setAppliedDepartment(e.target.value)
                setClientErrors((p) => ({
                  ...p,
                  applied_department: undefined,
                }))
              }}
              placeholder="e.g. Computer Science"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.applied_department && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.applied_department}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="adm-course" className="text-sm text-[#1b263b]">
              Course <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="adm-course"
              type="text"
              value={appliedCourse}
              onChange={(e) => {
                setAppliedCourse(e.target.value)
                setClientErrors((p) => ({ ...p, applied_course: undefined }))
              }}
              placeholder="e.g. B.Sc. Computer Science"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.applied_course && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.applied_course}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section C – Documents */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
          Section C – Documents
        </h3>

        {canUploadDocuments && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-[#f7f9f8] border border-[#e5e7eb] p-4">
            <div className="sm:col-span-5 flex flex-col gap-1">
              <label htmlFor="adm-doc-type" className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
                Document Type
              </label>
              <select
                id="adm-doc-type"
                value={selectedDocType}
                onChange={(e) =>
                  setSelectedDocType(e.target.value as AdmissionDocumentType)
                }
                className="rounded-none bg-[#ffffff] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
              >
                {ADMISSION_DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-7 flex flex-col gap-1">
              <label htmlFor="adm-doc-file" className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
                Attach File (PDF, JPG, PNG — Max 5 MB)
              </label>
              <label className="rounded-none bg-[#ffffff] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-[#3a5a40]" aria-hidden="true" />
                <span>Select document file...</span>
                <input
                  id="adm-doc-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileSelected}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        )}

        {docError && (
          <p role="alert" className="text-xs text-[#8f5048]">
            {docError}
          </p>
        )}

        {(existingDocuments.length > 0 || queuedDocs.length > 0) && (
          <div className="border border-[#e5e7eb] divide-y divide-[#e5e7eb]">
            {existingDocuments.map((doc) => (
              <div
                key={`existing-${doc.id}`}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-[#ffffff]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText
                    className="w-4 h-4 text-[#3a5a40] shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1b263b] truncate">
                      {doc.original_file_name}
                    </p>
                    <p className="text-xs text-[#5d6b7f]">
                      {doc.document_type} · Uploaded
                    </p>
                  </div>
                </div>
                <AdmissionStatusBadge status={doc.verification_status} />
              </div>
            ))}

            {queuedDocs.map((queued) => (
              <div
                key={queued.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-[#f7f9f8]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText
                    className="w-4 h-4 text-[#3a5a40] shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1b263b] truncate">
                      {queued.file.name}
                    </p>
                    <p className="text-xs text-[#5d6b7f]">
                      {queued.documentType} · Ready to upload
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveQueuedDoc(queued.id)}
                  aria-label={`Remove ${queued.file.name}`}
                  className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/25 px-2.5 py-1 text-xs font-bold inline-flex items-center gap-1 hover:bg-[#ebd3cf]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section D – Additional Information */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
          Section D – Additional Information
        </h3>

        <div className="flex flex-col gap-1">
          <label htmlFor="adm-remarks" className="text-sm text-[#1b263b]">
            Remarks
          </label>
          <textarea
            id="adm-remarks"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional remarks or notes..."
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
          />
        </div>
      </section>

      <div className="pt-4 border-t border-[#e5e7eb] flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" variant="secondary" disabled={submitting}>
          {submitting
            ? 'Saving...'
            : mode === 'create'
              ? 'Save as Draft'
              : 'Save Changes'}
        </Button>
        {showSubmitAction && (
          <Button
            type="button"
            variant="primary"
            disabled={submitting}
            onClick={() => void handleAction('submit')}
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
          </Button>
        )}
      </div>
    </form>
  )
}
