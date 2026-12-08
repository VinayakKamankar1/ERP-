import { Link } from 'react-router-dom'
import { Eye, Pencil, Power } from 'lucide-react'
import { StatusBadge } from '@/components/users/StatusBadge'
import type { FacultyProfile } from '@/types/faculty'

interface FacultyTableProps {
  faculty: FacultyProfile[]
  loading?: boolean
  canUpdate: boolean
  canToggleStatus: boolean
  onRequestStatusToggle: (profile: FacultyProfile) => void
}

function getPrimaryDepartmentName(profile: FacultyProfile): string {
  const assignments = profile.department_assignments ?? []
  const primary = assignments.find((a) => a.is_active && a.is_primary)
  const fallback = assignments.find((a) => a.is_active)
  return primary?.department?.name ?? fallback?.department?.name ?? 'Unassigned'
}

export function FacultyTable({
  faculty,
  loading = false,
  canUpdate,
  canToggleStatus,
  onRequestStatusToggle,
}: FacultyTableProps) {
  if (loading && faculty.length === 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-10 text-center text-sm text-[#5d6b7f]"
      >
        Loading faculty directory...
      </div>
    )
  }

  return (
    <div className="overflow-x-auto border border-[#e5e7eb]">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Faculty ID
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Employee Code
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Faculty Name
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Designation
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Department
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Qualification
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Employment Type
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Joining Date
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
          {faculty.length === 0 ? (
            <tr>
              <td
                colSpan={10}
                className="px-4 py-10 text-center text-sm text-[#5d6b7f]"
              >
                No faculty records found
              </td>
            </tr>
          ) : (
            faculty.map((member) => {
              const isActive = member.status === 'active'
              return (
                <tr key={member.id} className="hover:bg-[#f7f9f8]">
                  <td className="px-4 py-3 text-xs font-bold text-[#3a5a40] whitespace-nowrap">
                    {member.faculty_code}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-[#1b263b] whitespace-nowrap">
                    {member.employee_code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-bold text-[#1b263b]">
                      {member.full_name}
                    </p>
                    <p className="text-xs text-[#5d6b7f]">{member.email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#1b263b]">
                    {member.designation}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#1b263b]">
                    {getPrimaryDepartmentName(member)}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#5d6b7f]">
                    {member.qualification}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-[#1b263b] whitespace-nowrap">
                    {member.employment_type}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#5d6b7f] whitespace-nowrap">
                    {member.date_of_joining}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={member.status} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        to={`/super-admin/operations/faculty/${member.id}`}
                        aria-label={`View ${member.full_name}`}
                        className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      {canUpdate && (
                        <Link
                          to={`/super-admin/operations/faculty/${member.id}/edit`}
                          aria-label={`Edit ${member.full_name}`}
                          className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                      )}
                      {canToggleStatus && (
                        <button
                          type="button"
                          onClick={() => onRequestStatusToggle(member)}
                          className={`rounded-none border px-2.5 py-1 text-xs font-bold inline-flex items-center gap-1 erp-btn-interactive ${
                            isActive
                              ? 'bg-[#f2e1de] text-[#8f5048] border-[#8f5048]/30 hover:bg-[#ebd3cf]'
                              : 'bg-[#dce7d8] text-[#3a5a40] border-[#3a5a40]/30 hover:bg-[#cfe0c9]'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                        </button>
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
