import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  COLLEGE_ROLES,
  type CollegeRole,
  type CreateUserPayload,
  type ManagedAccountStatus,
  type ManagedUser,
  type UpdateUserPayload,
} from '@/types/userManagement'

interface UserFormBaseProps {
  submitting?: boolean
  serverErrors?: Record<string, string[]>
  serverMessage?: string | null
  onCancel: () => void
}

interface CreateUserFormProps extends UserFormBaseProps {
  mode: 'create'
  isSelf?: false
  initialUser?: undefined
  onSubmit: (payload: CreateUserPayload) => Promise<void>
}

interface EditUserFormProps extends UserFormBaseProps {
  mode: 'edit'
  isSelf?: boolean
  initialUser: ManagedUser
  onSubmit: (payload: UpdateUserPayload) => Promise<void>
}

type UserFormProps = CreateUserFormProps | EditUserFormProps

interface FormErrors {
  name?: string
  email?: string
  mobile_number?: string
  reference_code?: string
  role?: string
  status?: string
  password?: string
  password_confirmation?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MOBILE_PATTERN = /^\+?[0-9]{7,15}$/
const REF_PATTERN = /^[A-Za-z0-9_-]+$/
const STRONG_PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

export function UserForm(props: UserFormProps) {
  const {
    mode,
    submitting = false,
    serverErrors,
    serverMessage,
    onCancel,
  } = props

  const initialUser = mode === 'edit' ? props.initialUser : undefined
  const isSelf = mode === 'edit' ? Boolean(props.isSelf) : false

  const [name, setName] = useState(initialUser?.name ?? '')
  const [email, setEmail] = useState(initialUser?.email ?? '')
  const [mobileNumber, setMobileNumber] = useState(
    initialUser?.mobile_number ?? '',
  )
  const [referenceCode, setReferenceCode] = useState(
    initialUser?.reference_code ?? '',
  )
  const [role, setRole] = useState<CollegeRole>(
    initialUser?.role &&
      COLLEGE_ROLES.includes(initialUser.role as CollegeRole)
      ? (initialUser.role as CollegeRole)
      : 'Student',
  )
  const [status, setStatus] = useState<ManagedAccountStatus>(
    initialUser?.status ?? 'active',
  )
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [clientErrors, setClientErrors] = useState<FormErrors>({})

  const mergedErrors: FormErrors = {
    name: clientErrors.name ?? serverErrors?.name?.[0],
    email: clientErrors.email ?? serverErrors?.email?.[0],
    mobile_number:
      clientErrors.mobile_number ?? serverErrors?.mobile_number?.[0],
    reference_code:
      clientErrors.reference_code ?? serverErrors?.reference_code?.[0],
    role: clientErrors.role ?? serverErrors?.role?.[0],
    status: clientErrors.status ?? serverErrors?.status?.[0],
    password: clientErrors.password ?? serverErrors?.password?.[0],
    password_confirmation:
      clientErrors.password_confirmation ??
      serverErrors?.password_confirmation?.[0],
  }

  const validate = (): FormErrors => {
    const errors: FormErrors = {}

    if (name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.'
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }

    if (mobileNumber.trim() !== '' && !MOBILE_PATTERN.test(mobileNumber.trim())) {
      errors.mobile_number =
        'Mobile number must contain 7 to 15 digits (optional leading +).'
    }

    if (referenceCode.trim() !== '' && !REF_PATTERN.test(referenceCode.trim())) {
      errors.reference_code =
        'Identification reference may only contain letters, numbers, hyphens, and underscores.'
    }

    if (!COLLEGE_ROLES.includes(role)) {
      errors.role = 'Please select a valid role.'
    }

    if (mode === 'create') {
      if (!password) {
        errors.password = 'Password is required.'
      } else if (!STRONG_PASSWORD_PATTERN.test(password)) {
        errors.password =
          'Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.'
      }

      if (!passwordConfirmation) {
        errors.password_confirmation = 'Please confirm the password.'
      } else if (password !== passwordConfirmation) {
        errors.password_confirmation = 'Password confirmation does not match.'
      }
    }

    return errors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validate()
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    const commonPayload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      mobile_number: mobileNumber.trim() !== '' ? mobileNumber.trim() : null,
      reference_code: referenceCode.trim() !== '' ? referenceCode.trim() : null,
      role,
      status,
    }

    if (mode === 'create') {
      await props.onSubmit({
        ...commonPayload,
        password,
        password_confirmation: passwordConfirmation,
      })
    } else {
      await props.onSubmit(commonPayload)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
      {serverMessage && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm font-normal"
        >
          {serverMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-name" className="text-sm font-normal text-[#1b263b]">
            Full Name <span className="text-[#8f5048]">*</span>
          </label>
          <input
            id="user-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setClientErrors((prev) => ({ ...prev, name: undefined }))
            }}
            placeholder="Enter full name"
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
          {mergedErrors.name && (
            <p role="alert" className="text-xs font-normal text-[#8f5048]">
              {mergedErrors.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-email" className="text-sm font-normal text-[#1b263b]">
            Email Address <span className="text-[#8f5048]">*</span>
          </label>
          <input
            id="user-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setClientErrors((prev) => ({ ...prev, email: undefined }))
            }}
            placeholder="Enter email address"
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
          {mergedErrors.email && (
            <p role="alert" className="text-xs font-normal text-[#8f5048]">
              {mergedErrors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-mobile" className="text-sm font-normal text-[#1b263b]">
            Mobile Number
          </label>
          <input
            id="user-mobile"
            name="mobile_number"
            type="tel"
            value={mobileNumber}
            onChange={(e) => {
              setMobileNumber(e.target.value)
              setClientErrors((prev) => ({ ...prev, mobile_number: undefined }))
            }}
            placeholder="e.g. +919876543210"
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
          {mergedErrors.mobile_number && (
            <p role="alert" className="text-xs font-normal text-[#8f5048]">
              {mergedErrors.mobile_number}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-reference" className="text-sm font-normal text-[#1b263b]">
            Identification Reference
          </label>
          <input
            id="user-reference"
            name="reference_code"
            type="text"
            value={referenceCode}
            onChange={(e) => {
              setReferenceCode(e.target.value)
              setClientErrors((prev) => ({ ...prev, reference_code: undefined }))
            }}
            placeholder="e.g. EMP-001 or STU-2026-001"
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
          {mergedErrors.reference_code && (
            <p role="alert" className="text-xs font-normal text-[#8f5048]">
              {mergedErrors.reference_code}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-role" className="text-sm font-normal text-[#1b263b]">
            Assigned Role <span className="text-[#8f5048]">*</span>
          </label>
          <select
            id="user-role"
            name="role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value as CollegeRole)
              setClientErrors((prev) => ({ ...prev, role: undefined }))
            }}
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
          >
            {COLLEGE_ROLES.map((roleOption) => (
              <option key={roleOption} value={roleOption}>
                {roleOption}
              </option>
            ))}
          </select>
          {mergedErrors.role && (
            <p role="alert" className="text-xs font-normal text-[#8f5048]">
              {mergedErrors.role}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="user-status" className="text-sm font-normal text-[#1b263b]">
            Account Status <span className="text-[#8f5048]">*</span>
          </label>
          <select
            id="user-status"
            name="status"
            value={status}
            disabled={isSelf}
            onChange={(e) => {
              setStatus(e.target.value as ManagedAccountStatus)
              setClientErrors((prev) => ({ ...prev, status: undefined }))
            }}
            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] focus:outline-none focus:border-[#3a5a40] disabled:opacity-60"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {isSelf && (
            <p className="text-xs font-normal text-[#5d6b7f]">
              Self-deactivation is disabled for the currently signed-in administrator.
            </p>
          )}
          {mergedErrors.status && (
            <p role="alert" className="text-xs font-normal text-[#8f5048]">
              {mergedErrors.status}
            </p>
          )}
        </div>

        {mode === 'create' && (
          <>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="user-password"
                className="text-sm font-normal text-[#1b263b]"
              >
                Password <span className="text-[#8f5048]">*</span>
              </label>
              <div className="relative flex items-stretch">
                <input
                  id="user-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setClientErrors((prev) => ({ ...prev, password: undefined }))
                  }}
                  placeholder="Min 8 chars, mixed case, number & symbol"
                  className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded-none bg-[#f7f9f8] border border-l-0 border-[#d5dde0] px-3 text-[#5d6b7f] hover:bg-[#edf1ef] hover:text-[#1b263b]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {mergedErrors.password && (
                <p role="alert" className="text-xs font-normal text-[#8f5048]">
                  {mergedErrors.password}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="user-password-confirm"
                className="text-sm font-normal text-[#1b263b]"
              >
                Confirm Password <span className="text-[#8f5048]">*</span>
              </label>
              <input
                id="user-password-confirm"
                name="password_confirmation"
                type={showPassword ? 'text' : 'password'}
                required
                value={passwordConfirmation}
                onChange={(e) => {
                  setPasswordConfirmation(e.target.value)
                  setClientErrors((prev) => ({
                    ...prev,
                    password_confirmation: undefined,
                  }))
                }}
                placeholder="Re-enter password"
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
              />
              {mergedErrors.password_confirmation && (
                <p role="alert" className="text-xs font-normal text-[#8f5048]">
                  {mergedErrors.password_confirmation}
                </p>
              )}
            </div>
          </>
        )}
      </div>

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
            ? mode === 'create'
              ? 'Creating User...'
              : 'Saving Changes...'
            : mode === 'create'
              ? 'Create User'
              : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}
