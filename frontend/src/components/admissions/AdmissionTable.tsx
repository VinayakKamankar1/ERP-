import { Link } from 'react-router-dom'
import { ClipboardCheck, Eye, Pencil } from 'lucide-react'
import { AdmissionStatusBadge } from '@/components/admissions/AdmissionStatusBadge'
import type { AdmissionApplication } from '@/types/admissions'

interface AdmissionTableProps {
  applications: AdmissionApplication[]
  loading?: boolean
  canUpdate: boolean
  canReview: boolean
}

function formatDate(isoDate: string | null): string {
  if (!isoDate) return '—'
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed)
}

export function AdmissionTable({
  applications,
  loading = false,
  canUpdate,
  canReview,
}: AdmissionTableProps) {
  if (loading && applications.length === 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-10 text-center text-sm font-normal text-[#5d6b7f]"
      >
        Loading admission applications...
      </div>
    )
  }

  return (
    <div className="overflow-x-auto border border-[#e5e7eb]">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Application #
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Applicant Name
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Email
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Mobile
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Department
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Course
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Academic Year
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Application Date
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Status
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b] text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e5e7eb] bg-[#ffffff]">
          {applications.length === 0 ? (
            <tr>
              <td
                colSpan={10}
                className="px-4 py-10 text-center text-sm font-normal text-[#5d6b7f]"
              >
                No admission applications found
              </td>
            </tr>
          ) : (
            applications.map((app) => {
              const isEditable =
                canUpdate &&
                (app.status === 'Draft' || app.status === 'Documents Pending')

              return (
                <tr key={app.id} className="hover:bg-[#f7f9f8]">
                  <td className="px-4 py-3 text-xs font-bold text-[#3a5a40] whitespace-nowrap">
                    {app.application_number}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-[#1b263b]">
                    {app.applicant_name}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f]">
                    {app.email}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f] whitespace-nowrap">
                    {app.mobile_number}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#1b263b]">
                    {app.applied_department}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#1b263b]">
                    {app.applied_course}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-[#1b263b] whitespace-nowrap">
                    {app.applied_academic_year}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f] whitespace-nowrap">
                    {formatDate(app.application_date)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <AdmissionStatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        to={`/super-admin/administrator/admissions/${app.id}`}
                        aria-label={`View ${app.application_number}`}
                        className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      {isEditable && (
                        <Link
                          to={`/super-admin/administrator/admissions/${app.id}/edit`}
                          aria-label={`Edit ${app.application_number}`}
                          className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                      )}
                      {canReview && (
                        <Link
                          to={`/super-admin/administrator/admissions/${app.id}/review`}
                          aria-label={`Review ${app.application_number}`}
                          className="rounded-none bg-[#dce7d8] border border-[#3a5a40]/25 px-2.5 py-1 text-xs font-bold text-[#3a5a40] hover:bg-[#cfe0c9] inline-flex items-center gap-1"
                        >
                          <ClipboardCheck
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          <span>Review</span>
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
