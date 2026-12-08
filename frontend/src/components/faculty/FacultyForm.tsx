import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { GENDERS, type Gender } from '@/types/admissions'
import {
  EMPLOYMENT_TYPES,
  type DepartmentSummary,
  type EligibleFacultyUser,
  type EmploymentType,
  type FacultyFormPayload,
  type FacultyProfile,
} from '@/types/faculty'
import type { ManagedAccountStatus } from '@/types/userManagement'

interface FacultyFormProps {
  mode: 'create' | 'edit'
  initialProfile?: FacultyProfile
  eligibleUsers?: EligibleFacultyUser[]
  departments?: DepartmentSummary[]
  submitting?: boolean
  serverErrors?: Record<string, string[]>
  serverMessage?: string | null
  onSubmit: (
    payload: FacultyFormPayload,
    options: {
      photo?: File | null
      primaryDepartmentId?: number | null
      additionalDepartmentId?: number | null
    },
  ) => Promise<void>
  onCancel: () => void
}

interface FormErrors {
  user_id?: string
  employee_code?: string
  date_of_birth?: string
  mobile_number?: string
  address?: string
  emergency_contact?: string
  qualification?: string
  specialization?: string
  experience_years?: string
  date_of_joining?: string
  designation?: string
  profile_photo?: string
}

const MOBILE_PATTERN = /^\+?[0-9]{7,15}$/
const CODE_PATTERN = /^[A-Za-z0-9_-]+$/

export function FacultyForm({
  mode,
  initialProfile,
  eligibleUsers = [],
  departments = [],
  submitting = false,
  serverErrors,
  serverMessage,
  onSubmit,
  onCancel,
}: FacultyFormProps) {
  const [userId, setUserId] = useState<string>(
    eligibleUsers[0] ? String(eligibleUsers[0].id) : '',
  )
  const [employeeCode, setEmployeeCode] = useState(
    initialProfile?.employee_code ?? '',
  )
  const [dateOfBirth, setDateOfBirth] = useState(
    initialProfile?.date_of_birth ?? '',
  )
  const [gender, setGender] = useState<Gender>(
    initialProfile?.gender ?? 'Male',
  )
  const [mobileNumber, setMobileNumber] = useState(
    initialProfile?.mobile_number ?? '',
  )
  const [address, setAddress] = useState(initialProfile?.address ?? '')
  const [emergencyContact, setEmergencyContact] = useState(
    initialProfile?.emergency_contact ?? '',
  )

  const [qualification, setQualification] = useState(
    initialProfile?.qualification ?? '',
  )
  const [specialization, setSpecialization] = useState(
    initialProfile?.specialization ?? '',
  )
  const [experienceYears, setExperienceYears] = useState(
    initialProfile?.experience_years ?? '0',
  )
  const [dateOfJoining, setDateOfJoining] = useState(
    initialProfile?.date_of_joining ?? '',
  )
  const [employmentType, setEmploymentType] = useState<EmploymentType>(
    initialProfile?.employment_type ?? 'Permanent',
  )
  const [designation, setDesignation] = useState(
    initialProfile?.designation ?? '',
  )
  const [status, setStatus] = useState<ManagedAccountStatus>(
    initialProfile?.status ?? 'active',
  )
  const [photo, setPhoto] = useState<File | null>(null)

  const [primaryDeptId, setPrimaryDeptId] = useState('')
  const [additionalDeptId, setAdditionalDeptId] = useState('')
  const [clientErrors, setClientErrors] = useState<FormErrors>({})

  const mergedErrors: FormErrors = {
    user_id: clientErrors.user_id ?? serverErrors?.user_id?.[0],
    employee_code:
      clientErrors.employee_code ?? serverErrors?.employee_code?.[0],
    date_of_birth:
      clientErrors.date_of_birth ?? serverErrors?.date_of_birth?.[0],
    mobile_number:
      clientErrors.mobile_number ?? serverErrors?.mobile_number?.[0],
    address: clientErrors.address ?? serverErrors?.address?.[0],
    emergency_contact:
      clientErrors.emergency_contact ?? serverErrors?.emergency_contact?.[0],
    qualification:
      clientErrors.qualification ?? serverErrors?.qualification?.[0],
    specialization:
      clientErrors.specialization ?? serverErrors?.specialization?.[0],
    experience_years:
      clientErrors.experience_years ?? serverErrors?.experience_years?.[0],
    date_of_joining:
      clientErrors.date_of_joining ?? serverErrors?.date_of_joining?.[0],
    designation: clientErrors.designation ?? serverErrors?.designation?.[0],
    profile_photo:
      clientErrors.profile_photo ?? serverErrors?.profile_photo?.[0],
  }

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (!file) return

    if (file.type && !['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setClientErrors((p) => ({
        ...p,
        profile_photo: 'Profile photo must be JPG or PNG.',
      }))
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setClientErrors((p) => ({
        ...p,
        profile_photo: 'Profile photo must not exceed 2 MB.',
      }))
      return
    }

    setClientErrors((p) => ({ ...p, profile_photo: undefined }))
    setPhoto(file)
  }

  const validate = (): FormErrors => {
    const errors: FormErrors = {}
    if (mode === 'create' && !userId) {
      errors.user_id = 'Please select an existing Teacher / Faculty user account.'
    }
    if (!employeeCode.trim() || !CODE_PATTERN.test(employeeCode.trim())) {
      errors.employee_code =
        'Employee code is required (letters, numbers, hyphens, underscores).'
    }
    if (!dateOfBirth) errors.date_of_birth = 'Date of birth is required.'
    if (mobileNumber.trim() && !MOBILE_PATTERN.test(mobileNumber.trim())) {
      errors.mobile_number = 'Mobile number must be 7 to 15 digits.'
    }
    if (!address.trim()) errors.address = 'Address is required.'
    if (!emergencyContact.trim()) {
      errors.emergency_contact = 'Emergency contact is required.'
    }
    if (!qualification.trim()) {
      errors.qualification = 'Qualification is required.'
    }
    if (!specialization.trim()) {
      errors.specialization = 'Specialization is required.'
    }
    const exp = Number(experienceYears)
    if (Number.isNaN(exp) || exp < 0 || exp > 60) {
      errors.experience_years = 'Experience must be between 0 and 60 years.'
    }
    if (!dateOfJoining) errors.date_of_joining = 'Date of joining is required.'
    if (!designation.trim()) errors.designation = 'Designation is required.'
    return errors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validate()
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) return

    const payload: FacultyFormPayload = {
      ...(mode === 'create' ? { user_id: Number(userId) } : {}),
      employee_code: employeeCode.trim(),
      date_of_birth: dateOfBirth,
      gender,
      mobile_number: mobileNumber.trim() !== '' ? mobileNumber.trim() : null,
      address: address.trim(),
      qualification: qualification.trim(),
      specialization: specialization.trim(),
      experience_years: Number(experienceYears),
      date_of_joining: dateOfJoining,
      employment_type: employmentType,
      designation: designation.trim(),
      status,
      emergency_contact: emergencyContact.trim(),
    }

    await onSubmit(payload, {
      photo,
      primaryDepartmentId: primaryDeptId ? Number(primaryDeptId) : null,
      additionalDepartmentId:
        additionalDeptId && additionalDeptId !== primaryDeptId
          ? Number(additionalDeptId)
          : null,
    })
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-8">
      {serverMessage && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {serverMessage}
        </div>
      )}

      {/* Personal Information */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mode === 'create' ? (
            <div className="md:col-span-2 flex flex-col gap-1">
              <label htmlFor="fac-user-id" className="text-sm text-[#1b263b]">
                Teacher / Faculty User Account{' '}
                <span className="text-[#8f5048]">*</span>
              </label>
              <select
                id="fac-user-id"
                value={userId}
                onChange={(e) => {
                  setUserId(e.target.value)
                  setClientErrors((p) => ({ ...p, user_id: undefined }))
                }}
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
              >
                {eligibleUsers.length === 0 ? (
                  <option value="">
                    No unlinked Teacher / Faculty accounts available
                  </option>
                ) : (
                  eligibleUsers.map((u) => (
                    <option key={u.id} value={String(u.id)}>
                      {u.name} ({u.email})
                    </option>
                  ))
                )}
              </select>
              {mergedErrors.user_id && (
                <p role="alert" className="text-xs text-[#8f5048]">
                  {mergedErrors.user_id}
                </p>
              )}
            </div>
          ) : (
            <div className="md:col-span-2 flex flex-col gap-1">
              <span className="text-sm text-[#1b263b]">Linked User Account</span>
              <div className="rounded-none bg-[#edf1ef] border border-[#d5dde0] px-3 py-2 text-sm font-bold text-[#1b263b]">
                {initialProfile?.full_name} ({initialProfile?.email})
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <span className="text-sm text-[#1b263b]">Faculty ID</span>
            <div className="rounded-none bg-[#edf1ef] border border-[#d5dde0] px-3 py-2 text-sm text-[#5d6b7f]">
              {initialProfile?.faculty_code ?? 'Auto-generated on save'}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-emp-code" className="text-sm text-[#1b263b]">
              Employee Code <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-emp-code"
              type="text"
              value={employeeCode}
              onChange={(e) => {
                setEmployeeCode(e.target.value)
                setClientErrors((p) => ({ ...p, employee_code: undefined }))
              }}
              placeholder="e.g. EMP-FAC-001"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.employee_code && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.employee_code}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-dob" className="text-sm text-[#1b263b]">
              Date of Birth <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-dob"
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
            <label htmlFor="fac-gender" className="text-sm text-[#1b263b]">
              Gender <span className="text-[#8f5048]">*</span>
            </label>
            <select
              id="fac-gender"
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
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-mobile" className="text-sm text-[#1b263b]">
              Mobile Number
            </label>
            <input
              id="fac-mobile"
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
            <label htmlFor="fac-emergency" className="text-sm text-[#1b263b]">
              Emergency Contact <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-emergency"
              type="text"
              value={emergencyContact}
              onChange={(e) => {
                setEmergencyContact(e.target.value)
                setClientErrors((p) => ({ ...p, emergency_contact: undefined }))
              }}
              placeholder="Emergency contact name & number"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.emergency_contact && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.emergency_contact}
              </p>
            )}
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="fac-address" className="text-sm text-[#1b263b]">
              Address <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-address"
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value)
                setClientErrors((p) => ({ ...p, address: undefined }))
              }}
              placeholder="Residential address"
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

      {/* Professional Information */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
          Professional Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="fac-qual" className="text-sm text-[#1b263b]">
              Qualification <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-qual"
              type="text"
              value={qualification}
              onChange={(e) => {
                setQualification(e.target.value)
                setClientErrors((p) => ({ ...p, qualification: undefined }))
              }}
              placeholder="e.g. Ph.D. Computer Science"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.qualification && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.qualification}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-spec" className="text-sm text-[#1b263b]">
              Specialization <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-spec"
              type="text"
              value={specialization}
              onChange={(e) => {
                setSpecialization(e.target.value)
                setClientErrors((p) => ({ ...p, specialization: undefined }))
              }}
              placeholder="e.g. Distributed Systems"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.specialization && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.specialization}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-exp" className="text-sm text-[#1b263b]">
              Experience (Years) <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-exp"
              type="number"
              step="0.5"
              min="0"
              max="60"
              value={experienceYears}
              onChange={(e) => {
                setExperienceYears(e.target.value)
                setClientErrors((p) => ({ ...p, experience_years: undefined }))
              }}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.experience_years && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.experience_years}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-joining" className="text-sm text-[#1b263b]">
              Date of Joining <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-joining"
              type="date"
              value={dateOfJoining}
              onChange={(e) => {
                setDateOfJoining(e.target.value)
                setClientErrors((p) => ({ ...p, date_of_joining: undefined }))
              }}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.date_of_joining && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.date_of_joining}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-emp-type" className="text-sm text-[#1b263b]">
              Employment Type <span className="text-[#8f5048]">*</span>
            </label>
            <select
              id="fac-emp-type"
              value={employmentType}
              onChange={(e) =>
                setEmploymentType(e.target.value as EmploymentType)
              }
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-desig" className="text-sm text-[#1b263b]">
              Designation <span className="text-[#8f5048]">*</span>
            </label>
            <input
              id="fac-desig"
              type="text"
              value={designation}
              onChange={(e) => {
                setDesignation(e.target.value)
                setClientErrors((p) => ({ ...p, designation: undefined }))
              }}
              placeholder="e.g. Associate Professor"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            />
            {mergedErrors.designation && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.designation}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fac-status" className="text-sm text-[#1b263b]">
              Profile Status
            </label>
            <select
              id="fac-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as ManagedAccountStatus)
              }
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="fac-photo" className="text-sm text-[#1b263b]">
              Profile Photo (JPG / PNG, Max 2 MB)
            </label>
            <input
              id="fac-photo"
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={handlePhotoChange}
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-1.5 text-sm text-[#1b263b]"
            />
            {mergedErrors.profile_photo && (
              <p role="alert" className="text-xs text-[#8f5048]">
                {mergedErrors.profile_photo}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Department Information (Create Mode) */}
      {mode === 'create' && departments.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#3a5a40] border-b border-[#e5e7eb] pb-2">
            Department Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="fac-primary-dept" className="text-sm text-[#1b263b]">
                Primary Department
              </label>
              <select
                id="fac-primary-dept"
                value={primaryDeptId}
                onChange={(e) => setPrimaryDeptId(e.target.value)}
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b]"
              >
                <option value="">Assign later</option>
                {departments.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="fac-extra-dept" className="text-sm text-[#1b263b]">
                Additional Department (Optional)
              </label>
              <select
                id="fac-extra-dept"
                value={additionalDeptId}
                onChange={(e) => setAdditionalDeptId(e.target.value)}
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b]"
              >
                <option value="">None</option>
                {departments.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      )}

      <div className="pt-4 border-t border-[#e5e7eb] flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting
            ? 'Saving...'
            : mode === 'create'
              ? 'Create Faculty Profile'
              : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}
