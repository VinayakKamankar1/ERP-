import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiClientError } from '@/api/client'
import { Card } from '@/components/ui/Card'
import {
  AdmissionForm,
  type QueuedAdmissionDocument,
} from '@/components/admissions/AdmissionForm'
import { useAuth } from '@/hooks/useAuth'
import { admissionService } from '@/services/admissionService'
import type {
  AdmissionApplication,
  AdmissionFormPayload,
} from '@/types/admissions'

export function AdmissionEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [application, setApplication] = useState<AdmissionApplication | null>(
    null,
  )
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string[]>>()
  const [serverMessage, setServerMessage] = useState<string | null>(null)

  const canSubmit = Boolean(
    user?.permissions.includes('admissions.submit') ||
      user?.roles.includes('Super Admin'),
  )
  const canUploadDocuments = Boolean(
    user?.permissions.includes('admissions.documents.upload') ||
      user?.roles.includes('Super Admin'),
  )

  useEffect(() => {
    if (!id) return
    let active = true

    const load = async () => {
      setLoading(true)
      setLoadError(null)
      try {
        const fetched = await admissionService.getApplication(id)
        if (active) setApplication(fetched)
      } catch (err) {
        if (!active) return
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : 'Unable to load admission application.',
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [id])

  const persistUpdate = async (
    payload: AdmissionFormPayload,
    queuedDocs: QueuedAdmissionDocument[],
    shouldSubmit: boolean,
  ) => {
    if (!id) return
    setSubmitting(true)
    setServerErrors(undefined)
    setServerMessage(null)

    try {
      const updated = await admissionService.updateApplication(id, payload)

      for (const doc of queuedDocs) {
        await admissionService.uploadDocument(
          updated.id,
          doc.documentType,
          doc.file,
        )
      }

      if (shouldSubmit) {
        await admissionService.submitApplication(updated.id)
      }

      navigate('/super-admin/administrator/admissions', {
        replace: true,
        state: {
          successMessage: shouldSubmit
            ? `Application ${updated.application_number} updated and submitted.`
            : `Application ${updated.application_number} updated successfully.`,
        },
      })
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerErrors(err.errors)
        setServerMessage(err.message)
      } else {
        setServerMessage('Unable to update admission application.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Card title="Edit Application" accentLeft>
        <p className="text-sm text-[#5d6b7f]">
          Loading admission application...
        </p>
      </Card>
    )
  }

  if (loadError || !application) {
    return (
      <Card title="Edit Application" accentLeft>
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {loadError ?? 'Admission application not found.'}
        </div>
      </Card>
    )
  }

  const isEditable =
    application.status === 'Draft' || application.status === 'Documents Pending'

  if (!isEditable) {
    return (
      <Card title={`Edit Application: ${application.application_number}`} accentLeft>
        <div className="space-y-4">
          <div
            role="alert"
            className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
          >
            Applications in {application.status} status cannot be edited.
          </div>
          <Link
            to={`/super-admin/administrator/admissions/${application.id}`}
            className="inline-block rounded-none bg-[#3a5a40] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider"
          >
            View Application Details
          </Link>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6 erp-fade-up">
      <Card
        title={`Edit Application: ${application.application_number}`}
        subtitle={`Current Status: ${application.status}`}
        accentLeft
      >
        <AdmissionForm
          mode="edit"
          initialApplication={application}
          existingDocuments={application.documents ?? []}
          canSubmit={canSubmit}
          canUploadDocuments={canUploadDocuments}
          submitting={submitting}
          serverErrors={serverErrors}
          serverMessage={serverMessage}
          onSaveDraft={(payload, docs) => persistUpdate(payload, docs, false)}
          onSubmitApplication={(payload, docs) =>
            persistUpdate(payload, docs, true)
          }
          onCancel={() =>
            navigate(`/super-admin/administrator/admissions/${application.id}`)
          }
        />
      </Card>
    </div>
  )
}
