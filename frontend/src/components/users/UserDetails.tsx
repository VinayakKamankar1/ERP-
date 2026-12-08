import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/users/StatusBadge'
import type { ManagedUser } from '@/types/userManagement'

interface UserDetailsProps {
  user: ManagedUser
  isSelf: boolean
  onRequestStatusToggle: () => void
}

function formatDateTime(iso: string | null, fallback = '—'): string {
  if (!iso) return fallback
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return fallback
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function UserDetails({
  user,
  isSelf,
  onRequestStatusToggle,
}: UserDetailsProps) {
  const isActive = user.status === 'active'
  const disableSelfDeactivate = isSelf && isActive

  return (
    <div className="space-y-6 erp-fade-up">
      <Card
        title={user.name}
        subtitle={`Account ID #${user.id}${
          user.reference_code ? ` · Reference: ${user.reference_code}` : ''
        }`}
        accentLeft
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f] border-b border-[#e5e7eb] pb-2">
              Personal &amp; Contact Information
            </h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#5d6b7f]">Full Name</dt>
                <dd className="font-bold text-[#1b263b]">{user.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5d6b7f]">
                  Identification Reference
                </dt>
                <dd className="font-normal text-[#1b263b]">
                  {user.reference_code ?? 'Not assigned'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5d6b7f]">Email Address</dt>
                <dd className="font-normal text-[#1b263b]">{user.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5d6b7f]">Mobile Number</dt>
                <dd className="font-normal text-[#1b263b]">
                  {user.mobile_number ?? 'Not provided'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f] border-b border-[#e5e7eb] pb-2">
              Role &amp; Account Lifecycle
            </h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#5d6b7f]">Assigned Role</dt>
                <dd className="font-bold text-[#1b263b]">
                  {user.role ?? 'Unassigned'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5d6b7f]">Account Status</dt>
                <dd className="mt-1">
                  <StatusBadge status={user.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5d6b7f]">Registration Date</dt>
                <dd className="font-normal text-[#1b263b]">
                  {formatDateTime(user.created_at)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5d6b7f]">Last Login Date</dt>
                <dd className="font-normal text-[#1b263b]">
                  {formatDateTime(user.last_login_at, 'Never logged in')}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#e5e7eb] flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/super-admin/administrator/users"
            className="rounded-none bg-[#f7f9f8] text-[#1b263b] border border-[#d5dde0] hover:bg-[#edf1ef] px-4 py-2 text-xs font-bold uppercase tracking-wider erp-btn-interactive"
          >
            Back to User Management
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/super-admin/administrator/users/${user.id}/edit`}
              className="rounded-none bg-[#3a5a40] text-white border border-[#3a5a40] hover:bg-[#314d36] px-4 py-2 text-xs font-bold uppercase tracking-wider erp-btn-interactive"
            >
              Edit User
            </Link>

            <Button
              type="button"
              variant={isActive ? 'danger' : 'primary'}
              disabled={disableSelfDeactivate}
              title={
                disableSelfDeactivate
                  ? 'You cannot deactivate your own account'
                  : undefined
              }
              onClick={onRequestStatusToggle}
            >
              {isActive ? 'Deactivate Account' : 'Activate Account'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
