import { Link } from 'react-router-dom'
import { Eye, Pencil, Power } from 'lucide-react'
import { StatusBadge } from '@/components/users/StatusBadge'
import type { ManagedUser } from '@/types/userManagement'

interface UserTableProps {
  users: ManagedUser[]
  currentUserId: number | null
  loading?: boolean
  onRequestStatusToggle: (user: ManagedUser) => void
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function UserTable({
  users,
  currentUserId,
  loading = false,
  onRequestStatusToggle,
}: UserTableProps) {
  if (loading && users.length === 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-10 text-center text-sm font-normal text-[#5d6b7f]"
      >
        Loading user directory...
      </div>
    )
  }

  return (
    <div className="overflow-x-auto border border-[#e5e7eb]">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              User ID / Reference
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Full Name
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Email
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Mobile Number
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Assigned Role
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Account Status
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
              Registration Date
            </th>
            <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b] text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e5e7eb] bg-[#ffffff]">
          {users.length === 0 ? (
            <tr>
              <td
                colSpan={8}
                className="px-4 py-10 text-center text-sm font-normal text-[#5d6b7f]"
              >
                No users found
              </td>
            </tr>
          ) : (
            users.map((user) => {
              const isSelf = currentUserId !== null && user.id === currentUserId
              const isActive = user.status === 'active'
              const disableSelfDeactivate = isSelf && isActive

              return (
                <tr key={user.id} className="hover:bg-[#f7f9f8]">
                  <td className="px-4 py-3 text-xs font-bold text-[#1b263b] whitespace-nowrap">
                    {user.reference_code ? (
                      <span>{user.reference_code}</span>
                    ) : (
                      <span className="text-[#5d6b7f]">#{user.id}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-[#1b263b]">
                    {user.name}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f]">
                    {user.email}
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f] whitespace-nowrap">
                    {user.mobile_number ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs font-normal text-[#1b263b] whitespace-nowrap">
                    <span className="inline-block rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2 py-0.5 font-bold">
                      {user.role ?? 'Unassigned'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={user.status} />
                  </td>
                  <td className="px-4 py-3 text-sm font-normal text-[#5d6b7f] whitespace-nowrap">
                    {formatDate(user.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        to={`/super-admin/administrator/users/${user.id}`}
                        aria-label={`View ${user.name}`}
                        className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      <Link
                        to={`/super-admin/administrator/users/${user.id}/edit`}
                        aria-label={`Edit ${user.name}`}
                        className="rounded-none bg-[#f7f9f8] border border-[#d5dde0] px-2.5 py-1 text-xs font-bold text-[#1b263b] hover:bg-[#edf1ef] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        disabled={disableSelfDeactivate}
                        title={
                          disableSelfDeactivate
                            ? 'You cannot deactivate your own account'
                            : undefined
                        }
                        onClick={() => onRequestStatusToggle(user)}
                        className={`rounded-none border px-2.5 py-1 text-xs font-bold inline-flex items-center gap-1 erp-btn-interactive disabled:opacity-50 disabled:cursor-not-allowed ${
                          isActive
                            ? 'bg-[#f2e1de] text-[#8f5048] border-[#8f5048]/30 hover:bg-[#ebd3cf]'
                            : 'bg-[#dce7d8] text-[#3a5a40] border-[#3a5a40]/30 hover:bg-[#cfe0c9]'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                      </button>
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
