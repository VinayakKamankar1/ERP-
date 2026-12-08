import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiClientError } from '@/api/client'
import { Card } from '@/components/ui/Card'
import {
  AdmissionForm,
  type QueuedAdmissionDocument,
} from '@/components/admissions/AdmissionForm'
import { useAuth } from '@/hooks/useAuth'
import { admissionService } from '@/services/admissionService'
import type { AdmissionFormPayload } from '@/types/admissions'

export function AdmissionCreatePage() {
  const navigate = useNavigate()
  const { user } = useAuth()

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

  const persistApplication = async (
    payload: AdmissionFormPayload,
    queuedDocs: QueuedAdmissionDocument[],
    shouldSubmit: boolean,
  ) => {
    setSubmitting(true)
    setServerErrors(undefined)
    setServerMessage(null)

    try {
      const created = await admissionService.createApplication(payload)

      for (const doc of queuedDocs) {
        await admissionService.uploadDocument(
          created.id,
          doc.documentType,
          doc.file,
        )
      }

      if (shouldSubmit) {
        await admissionService.submitApplication(created.id)
      }

      navigate('/super-admin/administrator/admissions', {
        replace: true,
        state: {
          successMessage: shouldSubmit
            ? `Application ${created.application_number} submitted successfully.`
            : `Application ${created.application_number} saved as draft.`,
        },
      })
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerErrors(err.errors)
        setServerMessage(err.message)
      } else {
        setServerMessage('Unable to save admission application.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 erp-fade-up">
      <Card
        title="New Admission Application"
        subtitle="Complete applicant personal, academic, and document details."
        accentLeft
      >
        <AdmissionForm
          mode="create"
          canSubmit={canSubmit}
          canUploadDocuments={canUploadDocuments}
          submitting={submitting}
          serverErrors={serverErrors}
          serverMessage={serverMessage}
          onSaveDraft={(payload, docs) =>
            persistApplication(payload, docs, false)
          }
          onSubmitApplication={(payload, docs) =>
            persistApplication(payload, docs, true)
          }
          onCancel={() => navigate('/super-admin/administrator/admissions')}
        />
      </Card>
    </div>
  )
}
