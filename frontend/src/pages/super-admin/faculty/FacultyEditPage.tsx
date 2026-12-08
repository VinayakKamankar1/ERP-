import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { FacultyForm } from '@/components/faculty/FacultyForm'
import { Card } from '@/components/ui/Card'
import { facultyService } from '@/services/facultyService'
import type { FacultyFormPayload, FacultyProfile } from '@/types/faculty'

export function FacultyEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [profile, setProfile] = useState<FacultyProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>({})
  const [serverMessage, setServerMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true

    const load = async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const data = await facultyService.getFaculty(id)
        if (active) setProfile(data)
      } catch (error) {
        if (!active) return
        if (error instanceof ApiClientError) {
          setLoadError(error.message)
        } else {
          setLoadError('Unable to load faculty profile.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [id])

  const handleSubmit = async (
    payload: FacultyFormPayload,
    formOptions: { photo?: File | null },
  ) => {
    if (!profile) return

    setSubmitting(true)
    setServerErrors({})
    setServerMessage(null)

    try {
      const updated = await facultyService.updateFaculty(
        profile.id,
        payload,
        formOptions.photo,
      )
      navigate(`/super-admin/operations/faculty/${updated.id}`, {
        state: {
          successMessage: `Faculty profile "${updated.full_name}" updated successfully.`,
        },
      })
    } catch (error) {
      if (error instanceof ApiClientError) {
        setServerErrors(error.errors ?? {})
        setServerMessage(error.message)
      } else {
        setServerMessage('Unable to update faculty profile. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={
            id
              ? `/super-admin/operations/faculty/${id}`
              : '/super-admin/operations/faculty'
          }
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3a5a40] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Faculty Profile
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-[#1b263b]">
          Edit Faculty Profile
        </h1>
        <p className="mt-1 text-sm text-[#5d6b7f]">
          Update personal, professional, and employment details without
          altering linked user authentication credentials.
        </p>
      </div>

      <Card
        title={
          profile
            ? `${profile.full_name} (${profile.faculty_code})`
            : 'Faculty Profile'
        }
        accentLeft
      >
        {loading ? (
          <div
            role="status"
            className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-10 text-center text-sm text-[#5d6b7f]"
          >
            Loading faculty profile...
          </div>
        ) : loadError || !profile ? (
          <div
            role="alert"
            className="border border-[#8f5048] bg-[#f2e1de] px-4 py-3 text-sm text-[#8f5048]"
          >
            {loadError ?? 'Faculty profile not found.'}
          </div>
        ) : (
          <FacultyForm
            mode="edit"
            initialProfile={profile}
            submitting={submitting}
            serverErrors={serverErrors}
            serverMessage={serverMessage}
            onSubmit={handleSubmit}
            onCancel={() =>
              navigate(`/super-admin/operations/faculty/${profile.id}`)
            }
          />
        )}
      </Card>
    </div>
  )
}
