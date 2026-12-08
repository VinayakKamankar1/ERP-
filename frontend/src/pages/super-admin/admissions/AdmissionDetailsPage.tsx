import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Download, FileText, Upload, X } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { AdmissionStatusBadge } from '@/components/admissions/AdmissionStatusBadge'
import { ConfirmationDialog } from '@/components/users/ConfirmationDialog'
import { useAuth } from '@/hooks/useAuth'
import { admissionService } from '@/services/admissionService'
import {
  ADMISSION_DOCUMENT_TYPES,
  ALLOWED_STATUS_TRANSITIONS,
  type AdmissionApplication,
  type AdmissionDocument,
  type AdmissionDocumentType,
  type AdmissionStatus,
} from '@/types/admissions'
import type { AuthUser } from '@/types/auth'

function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false
  if (user.permissions.includes(permission)) return true
  return user.roles.includes('Super Admin')
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function AdmissionDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()

  const [application, setApplication] = useState<AdmissionApplication | null>(
    null,
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [reviewRemarks, setReviewRemarks] = useState('')
  const [pendingNextStatus, setPendingNextStatus] =
    useState<AdmissionStatus | null>(null)
  const [statusSubmitting, setStatusSubmitting] = useState(false)

  const [docType, setDocType] =
    useState<AdmissionDocumentType>('12th Marksheet')
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [docRemarks, setDocRemarks] = useState<Record<number, string>>({})
  const [verifyingDocId, setVerifyingDocId] = useState<number | null>(null)

  const canUpdate = hasPermission(user, 'admissions.update')
  const canSubmit = hasPermission(user, 'admissions.submit')
  const canReview = hasPermission(user, 'admissions.review')
  const canUploadDocs = hasPermission(user, 'admissions.documents.upload')
  const canVerifyDocs = hasPermission(user, 'admissions.documents.verify')

  const loadApplication = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const fetched = await admissionService.getApplication(id)
      setApplication(fetched)
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load admission application.',
      )
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void loadApplication()
  }, [loadApplication])

  const handleConfirmStatusChange = async () => {
    if (!application || !pendingNextStatus) return
    setStatusSubmitting(true)
    setError(null)
    setSuccessMessage(null)

    try {
      const updated =
        pendingNextStatus === 'Submitted' && application.status === 'Draft'
          ? await admissionService.submitApplication(
              application.id,
              reviewRemarks || null,
            )
          : await admissionService.changeStatus(
              application.id,
              pendingNextStatus,
              reviewRemarks || null,
            )

      setApplication(updated)
      setReviewRemarks('')
      setPendingNextStatus(null)
      setSuccessMessage(`Application status updated to ${updated.status}.`)
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to update application status.',
      )
      setPendingNextStatus(null)
    } finally {
      setStatusSubmitting(false)
    }
  }

  const handleUploadFile = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!application) return
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploadingDoc(true)
    setError(null)
    setSuccessMessage(null)
    try {
      await admissionService.uploadDocument(application.id, docType, file)
      await loadApplication()
      setSuccessMessage(`Document "${file.name}" uploaded successfully.`)
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to upload document.',
      )
    } finally {
      setUploadingDoc(false)
    }
  }

  const handleVerifyDocument = async (
    doc: AdmissionDocument,
    decision: 'Verified' | 'Rejected',
  ) => {
    if (!application) return
    setVerifyingDocId(doc.id)
    setError(null)
    setSuccessMessage(null)
    try {
      await admissionService.verifyDocument(
        application.id,
        doc.id,
        decision,
        docRemarks[doc.id] || null,
      )
      await loadApplication()
      setSuccessMessage(
        `Document "${doc.original_file_name}" marked as ${decision}.`,
      )
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to update document verification status.',
      )
    } finally {
      setVerifyingDocId(null)
    }
  }

  if (loading && !application) {
    return (
      <Card title="Application Details" accentLeft>
        <p className="text-sm text-[#5d6b7f]">
          Loading admission application...
        </p>
      </Card>
    )
  }

  if (error && !application) {
    return (
      <Card title="Application Details" accentLeft>
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {error}
        </div>
      </Card>
    )
  }

  if (!application) return null

  const nextStatuses = ALLOWED_STATUS_TRANSITIONS[application.status] ?? []
  const availableTransitions = nextStatuses.filter((status) =>
    status === 'Submitted' ? canSubmit : canReview,
  )

  const isEditable =
    canUpdate &&
    (application.status === 'Draft' ||
      application.status === 'Documents Pending')

  const documents = application.documents ?? []
  const histories = application.status_histories ?? []

  return (
    <div className="space-y-6 erp-fade-up">
      {/* Header Card */}
      <Card accentLeft>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3a5a40]">
              {application.application_number}
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#1b263b]">
              {application.applicant_name}
            </h2>
            <p className="mt-0.5 text-xs text-[#5d6b7f]">
              Application Date: {application.application_date} ·{' '}
              {application.applied_department} — {application.applied_course} (
              {application.applied_academic_year})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AdmissionStatusBadge status={application.status} />
            {isEditable && (
              <Link
                to={`/super-admin/administrator/admissions/${application.id}/edit`}
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] hover:bg-[#edf1ef] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#1b263b]"
              >
                Edit Application
              </Link>
            )}
            <Link
              to="/super-admin/administrator/admissions"
              className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] hover:bg-[#edf1ef] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#1b263b]"
            >
              Back to List
            </Link>
          </div>
        </div>
      </Card>

      {successMessage && (
        <div
          role="status"
          className="rounded-none bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/30 px-4 py-3 text-sm"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}

      {/* Personal & Academic Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Applicant Information" accentLeft>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#5d6b7f]">Full Name</dt>
              <dd className="font-bold text-[#1b263b]">
                {application.applicant_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Date of Birth</dt>
              <dd className="text-[#1b263b]">{application.date_of_birth}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Gender</dt>
              <dd className="text-[#1b263b]">{application.gender}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Email Address</dt>
              <dd className="text-[#1b263b]">{application.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Mobile Number</dt>
              <dd className="text-[#1b263b]">{application.mobile_number}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">City / State</dt>
              <dd className="text-[#1b263b]">
                {application.city}, {application.state}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#5d6b7f]">Address</dt>
              <dd className="text-[#1b263b]">{application.address}</dd>
            </div>
          </dl>
        </Card>

        <Card title="Academic & Application Information" accentLeft>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#5d6b7f]">Previous Qualification</dt>
              <dd className="font-bold text-[#1b263b]">
                {application.previous_qualification}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Previous Institution</dt>
              <dd className="text-[#1b263b]">
                {application.previous_institution}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">
                Previous Score (% / CGPA)
              </dt>
              <dd className="font-bold text-[#1b263b]">
                {application.previous_score}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Applied Academic Year</dt>
              <dd className="text-[#1b263b]">
                {application.applied_academic_year}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Applied Department</dt>
              <dd className="text-[#1b263b]">
                {application.applied_department}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5d6b7f]">Applied Course</dt>
              <dd className="text-[#1b263b]">{application.applied_course}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#5d6b7f]">Remarks</dt>
              <dd className="text-[#1b263b]">
                {application.remarks ?? 'No remarks recorded'}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Application Review & Status Transitions */}
      {availableTransitions.length > 0 && (
        <Card
          title="Application Review & Status Decision"
          subtitle="Move this application through permitted workflow transitions."
          accentLeft
        >
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-remarks"
                className="text-sm font-normal text-[#1b263b]"
              >
                Review Remarks
              </label>
              <textarea
                id="review-remarks"
                rows={2}
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
                placeholder="Enter review notes or decision remarks..."
                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {availableTransitions.map((nextStatus) => {
                const variant =
                  nextStatus === 'Rejected'
                    ? 'danger'
                    : nextStatus === 'Approved' ||
                        nextStatus === 'Submitted' ||
                        nextStatus === 'Enrolled'
                      ? 'primary'
                      : 'secondary'

                return (
                  <Button
                    key={nextStatus}
                    type="button"
                    variant={variant}
                    disabled={statusSubmitting}
                    onClick={() => setPendingNextStatus(nextStatus)}
                  >
                    {nextStatus === 'Submitted'
                      ? 'Submit Application'
                      : `Mark as ${nextStatus}`}
                  </Button>
                )
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Uploaded Documents & Verification */}
      <Card
        title="Admission Documents"
        subtitle="Uploaded supporting files and verification status."
      >
        <div className="space-y-4">
          {canUploadDocs && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-[#f7f9f8] border border-[#e5e7eb] p-4">
              <div className="sm:col-span-5">
                <label
                  htmlFor="details-doc-type"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                >
                  Document Type
                </label>
                <select
                  id="details-doc-type"
                  value={docType}
                  onChange={(e) =>
                    setDocType(e.target.value as AdmissionDocumentType)
                  }
                  className="rounded-none w-full bg-[#ffffff] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b]"
                >
                  {ADMISSION_DOCUMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-7">
                <label className="rounded-none bg-[#3a5a40] text-white hover:bg-[#314d36] px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {uploadingDoc ? 'Uploading...' : 'Upload Document'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    disabled={uploadingDoc}
                    onChange={(e) => void handleUploadFile(e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          )}

          {documents.length === 0 ? (
            <div className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-8 text-center text-sm text-[#5d6b7f]">
              No documents uploaded yet
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#e5e7eb]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
                    <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                      Document
                    </th>
                    <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                      Type
                    </th>
                    <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                      Uploaded
                    </th>
                    <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                      Verification
                    </th>
                    <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b] text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e7eb]">
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td className="px-4 py-3 text-sm font-bold text-[#1b263b]">
                        <span className="inline-flex items-center gap-2">
                          <FileText
                            className="w-4 h-4 text-[#3a5a40]"
                            aria-hidden="true"
                          />
                          <span>{doc.original_file_name}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5d6b7f]">
                        {doc.document_type}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5d6b7f]">
                        {formatDateTime(doc.uploaded_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <AdmissionStatusBadge
                            status={doc.verification_status}
                          />
                          {doc.verification_remarks && (
                            <p className="text-xs text-[#5d6b7f]">
                              {doc.verification_remarks}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          <a
                            href={doc.download_url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                          >
                            <Download
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Download</span>
                          </a>

                          {canVerifyDocs && (
                            <>
                              <input
                                type="text"
                                value={docRemarks[doc.id] ?? ''}
                                onChange={(e) =>
                                  setDocRemarks((prev) => ({
                                    ...prev,
                                    [doc.id]: e.target.value,
                                  }))
                                }
                                placeholder="Remarks..."
                                aria-label={`Verification remarks for ${doc.original_file_name}`}
                                className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2 py-1 text-xs w-32"
                              />
                              <button
                                type="button"
                                disabled={verifyingDocId === doc.id}
                                onClick={() =>
                                  void handleVerifyDocument(doc, 'Verified')
                                }
                                className="rounded-none bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/25 px-2.5 py-1 text-xs font-bold inline-flex items-center gap-1 hover:bg-[#cfe0c9]"
                              >
                                <Check
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>Verify</span>
                              </button>
                              <button
                                type="button"
                                disabled={verifyingDocId === doc.id}
                                onClick={() =>
                                  void handleVerifyDocument(doc, 'Rejected')
                                }
                                className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/25 px-2.5 py-1 text-xs font-bold inline-flex items-center gap-1 hover:bg-[#ebd3cf]"
                              >
                                <X
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Status History */}
      <Card
        title="Status History"
        subtitle="Audit trail of application status transitions and remarks."
      >
        {histories.length === 0 ? (
          <p className="text-sm text-[#5d6b7f]">No status history recorded.</p>
        ) : (
          <div className="overflow-x-auto border border-[#e5e7eb]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
                  <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Previous Status
                  </th>
                  <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    New Status
                  </th>
                  <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Remarks
                  </th>
                  <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Changed By
                  </th>
                  <th className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {histories.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3 text-xs text-[#5d6b7f]">
                      {entry.previous_status ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <AdmissionStatusBadge status={entry.new_status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-[#1b263b]">
                      {entry.remarks ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-[#1b263b]">
                      {entry.changed_by_user?.name ?? `User #${entry.changed_by}`}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5d6b7f]">
                      {formatDateTime(entry.changed_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmationDialog
        open={Boolean(pendingNextStatus)}
        title="Confirm Status Change"
        message={`Are you sure you want to change application ${application.application_number} from "${application.status}" to "${pendingNextStatus ?? ''}"?`}
        confirmLabel={`Confirm ${pendingNextStatus ?? ''}`}
        confirmVariant={
          pendingNextStatus === 'Rejected' ? 'danger' : 'primary'
        }
        loading={statusSubmitting}
        onConfirm={() => void handleConfirmStatusChange()}
        onCancel={() => setPendingNextStatus(null)}
      />
    </div>
  )
}
