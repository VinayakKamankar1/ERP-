import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { FacultyForm } from '@/components/faculty/FacultyForm'
import { Card } from '@/components/ui/Card'
import { facultyService } from '@/services/facultyService'
import type { FacultyFormOptions, FacultyFormPayload } from '@/types/faculty'

export function FacultyCreatePage() {
  const navigate = useNavigate()

  const [options, setOptions] = useState<FacultyFormOptions | null>(null)
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>({})
  const [serverMessage, setServerMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoadingOptions(true)
      setLoadError(null)
      try {
        const data = await facultyService.getOptions()
        if (active) {
          setOptions(data)
        }
      } catch (error) {
        if (!active) return
        if (error instanceof ApiClientError) {
          setLoadError(error.message)
        } else {
          setLoadError('Unable to load faculty form options.')
        }
      } finally {
        if (active) setLoadingOptions(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (
    payload: FacultyFormPayload,
    formOptions: {
      photo?: File | null
      primaryDepartmentId?: number | null
      additionalDepartmentId?: number | null
    },
  ) => {
    setSubmitting(true)
    setServerErrors({})
    setServerMessage(null)

    try {
      const created = await facultyService.createFaculty(
        payload,
        formOptions.photo,
      )

      if (formOptions.primaryDepartmentId) {
        await facultyService.assignDepartment(created.id, {
          department_id: formOptions.primaryDepartmentId,
          is_primary: true,
          designation: payload.designation,
        })
      }

      if (
        formOptions.additionalDepartmentId &&
        formOptions.additionalDepartmentId !== formOptions.primaryDepartmentId
      ) {
        await facultyService.assignDepartment(created.id, {
          department_id: formOptions.additionalDepartmentId,
          is_primary: false,
          designation: payload.designation,
        })
      }

      navigate('/super-admin/operations/faculty', {
        state: {
          successMessage: `Faculty profile "${created.full_name}" (${created.faculty_code}) created successfully.`,
        },
      })
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerErrors(error.errors ?? {})
        setServerMessage(error.message)
      } else {
        setServerMessage('Unable to create faculty profile. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/super-admin/operations/faculty"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3a5a40] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Faculty Directory
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#1b263b]">
            Add Faculty Profile
          </h1>
          <p className="mt-1 text-sm text-[#5d6b7f]">
            Link an existing Teacher / Faculty user account and record academic
            and department details.
          </p>
        </div>
      </div>

      <Card
        title="Faculty Profile Details"
        subtitle="Select an active Teacher / Faculty account and fill in required personal and professional details."
        accentLeft
      >
        {loadingOptions ? (
          <div
            role="status"
            className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-10 text-center text-sm text-[#5d6b7f]"
          >
            Loading eligible faculty accounts and departments...
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="border border-[#8f5048] bg-[#f2e1de] px-4 py-3 text-sm text-[#8f5048]"
          >
            {loadError}
          </div>
        ) : (
          <FacultyForm
            mode="create"
            eligibleUsers={options?.eligible_users ?? []}
            departments={options?.departments ?? []}
            submitting={submitting}
            serverErrors={serverErrors}
            serverMessage={serverMessage}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/super-admin/operations/faculty')}
          />
        )}
      </Card>
    </div>
  )
}
