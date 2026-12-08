import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Briefcase,
  Building2,
  ClipboardCheck,
  CreditCard,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'

interface FieldErrors {
  email?: string
  password?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const PLATFORM_CAPABILITIES = [
  {
    label: 'Student & Admission Management',
    icon: GraduationCap,
  },
  {
    label: 'Academic & Attendance Management',
    icon: BookOpen,
  },
  {
    label: 'Examination & Results Management',
    icon: ClipboardCheck,
  },
  {
    label: 'Fee & Accounting Management',
    icon: CreditCard,
  },
  {
    label: 'Faculty & HR Management',
    icon: Briefcase,
  },
  {
    label: 'Centralized Administration',
    icon: Building2,
  },
] as const

export function LoginPage() {
  const navigate = useNavigate()
  const { isAuthenticated, isSuperAdmin, initializing, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotInfo, setShowForgotInfo] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  if (!initializing && isAuthenticated && isSuperAdmin) {
    return <Navigate to="/super-admin" replace />
  }

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      errors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    }

    return errors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      await login({
        email: email.trim(),
        password,
        remember,
      })
      navigate('/super-admin', { replace: true })
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.errors) {
          setFieldErrors({
            email: err.errors.email?.[0],
            password: err.errors.password?.[0],
          })
        }
        setFormError(err.message)
      } else if (err instanceof Error) {
        setFormError(err.message)
      } else {
        setFormError('Authentication failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen erp-grid-bg text-[#1b263b] flex items-center">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Hero & Capabilities Overview */}
          <section className="lg:col-span-7 erp-fade-up">
            <div className="border-l-2 border-[#3a5a40] pl-3.5">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#1b263b]">
                COLLEGE ERP MANAGEMENT SYSTEM
              </p>
              <p className="mt-0.5 text-xs font-normal text-[#5d6b7f]">
                Unified Academic &amp; Administrative Portal
              </p>
            </div>

            <div className="mt-6">
              <p className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.14] tracking-tight text-[#1b263b]">
                <span className="block">One Campus.</span>
                <span className="block">One Platform.</span>
                <span className="block text-[#3a5a40]">
                  Smarter Management.
                </span>
              </p>
              <p className="mt-4 max-w-xl text-sm sm:text-base font-normal leading-relaxed text-[#5d6b7f]">
                An integrated digital platform for managing academic activities,
                student records, faculty, examinations, finance and college
                administration.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl">
              {PLATFORM_CAPABILITIES.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-none bg-[#ffffff] border border-[#e5e7eb] px-4 py-3 flex items-center gap-3 erp-card-interactive"
                >
                  <span className="rounded-none w-8 h-8 shrink-0 bg-[#dce7d8] text-[#3a5a40] flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs sm:text-sm font-normal text-[#1b263b]">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-4 border-t border-[#e5e7eb] max-w-2xl">
              <p className="text-xs font-normal text-[#73808f]">
                &copy; 2026 College ERP Management System
              </p>
            </div>
          </section>

          {/* Right Secure Login Card */}
          <section className="lg:col-span-5 flex justify-center lg:justify-end erp-fade-up">
            <div className="w-full max-w-[440px] rounded-none bg-[#ffffff] border border-[#e5e7eb] shadow-sm">
              {/* Two-tone top accent bar */}
              <div className="h-1 w-full flex" aria-hidden="true">
                <div className="w-2/3 bg-[#3a5a40]" />
                <div className="w-1/3 bg-[#588157]" />
              </div>

              <div className="px-6 sm:px-8 pt-7 pb-5 text-center border-b border-[#e5e7eb]">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#5d6b7f]">
                  COLLEGE ERP MANAGEMENT SYSTEM
                </p>
                <h1 className="mt-1.5 text-2xl font-bold uppercase tracking-[0.12em] text-[#1b263b]">
                  SECURE LOGIN
                </h1>
                <p className="mt-1 text-xs font-normal text-[#5d6b7f]">
                  Super Admin Authentication
                </p>
              </div>

              <div className="p-6 sm:p-8">
                {formError && (
                  <div
                    role="alert"
                    className="mb-5 rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm font-normal"
                  >
                    {formError}
                  </div>
                )}

                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  noValidate
                  className="space-y-5"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="email"
                      className="text-sm font-normal text-[#1b263b]"
                    >
                      Email Address{' '}
                      <span className="text-[#8f5048]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: undefined,
                          }))
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? 'email-error' : undefined
                      }
                      placeholder="Enter your email address"
                      className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
                    />
                    {fieldErrors.email && (
                      <p
                        id="email-error"
                        role="alert"
                        className="text-xs font-normal text-[#8f5048]"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="password"
                      className="text-sm font-normal text-[#1b263b]"
                    >
                      Password{' '}
                      <span className="text-[#8f5048]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <div className="relative flex items-stretch">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          if (fieldErrors.password) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              password: undefined,
                            }))
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={
                          fieldErrors.password ? 'password-error' : undefined
                        }
                        placeholder="Enter your password"
                        className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 pr-11 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        aria-pressed={showPassword}
                        className="rounded-none bg-[#f7f9f8] border border-l-0 border-[#d5dde0] px-3 text-[#5d6b7f] hover:bg-[#edf1ef] hover:text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p
                        id="password-error"
                        role="alert"
                        className="text-xs font-normal text-[#8f5048]"
                      >
                        {fieldErrors.password}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-0.5">
                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-normal text-[#1b263b] cursor-pointer">
                      <input
                        id="remember"
                        name="remember"
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="rounded-none h-4 w-4 border border-[#d5dde0] accent-[#3a5a40]"
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowForgotInfo((prev) => !prev)}
                      className="text-xs sm:text-sm font-normal text-[#5d6b7f] hover:text-[#3a5a40] hover:underline focus:outline-none focus:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {showForgotInfo && (
                    <div className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3.5 py-2.5 text-xs font-normal text-[#5d6b7f]">
                      Super Admin password recovery requires terminal access.
                      Please contact the system administrator.
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="w-full py-3"
                  >
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </Button>
                </form>
              </div>

              <div className="px-6 sm:px-8 py-4 border-t border-[#e5e7eb] flex items-center justify-center gap-2 text-xs font-normal text-[#73808f]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#588157]" aria-hidden="true" />
                <span>Secure access to College ERP Management System</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
