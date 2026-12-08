import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { Card } from '@/components/ui/Card'
import { ConfirmationDialog } from '@/components/users/ConfirmationDialog'
import { Pagination } from '@/components/users/Pagination'
import { UserFilters } from '@/components/users/UserFilters'
import { UserTable } from '@/components/users/UserTable'
import { useAuth } from '@/hooks/useAuth'
import { userManagementService } from '@/services/userManagementService'
import type {
  ManagedAccountStatus,
  ManagedUser,
  PaginationMeta,
} from '@/types/userManagement'

const DEFAULT_META: PaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
  from: null,
  to: null,
}

export function UserManagementPage() {
  const { user: currentUser } = useAuth()
  const location = useLocation()
  const routeSuccess =
    (location.state as { successMessage?: string } | null)?.successMessage ??
    null

  const [users, setUsers] = useState<ManagedUser[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'' | ManagedAccountStatus>('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(
    routeSuccess,
  )

  const [pendingStatusUser, setPendingStatusUser] = useState<ManagedUser | null>(
    null,
  )
  const [statusUpdating, setStatusUpdating] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await userManagementService.listUsers({
        search,
        role: roleFilter,
        status: statusFilter,
        page,
        per_page: 10,
      })
      setUsers(response.users)
      setMeta(response.meta)
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load user directory.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [search, roleFilter, statusFilter, page])

  useEffect(() => {
    void fetchUsers()
  }, [fetchUsers])

  const handleClearFilters = () => {
    setSearch('')
    setRoleFilter('')
    setStatusFilter('')
    setPage(1)
  }

  const handleConfirmStatusToggle = async () => {
    if (!pendingStatusUser) return
    const nextStatus: ManagedAccountStatus =
      pendingStatusUser.status === 'active' ? 'inactive' : 'active'

    setStatusUpdating(true)
    setError(null)
    try {
      const updated = await userManagementService.updateUserStatus(
        pendingStatusUser.id,
        nextStatus,
      )
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      setSuccessMessage(
        `${updated.name} has been ${
          nextStatus === 'active' ? 'activated' : 'deactivated'
        }.`,
      )
      setPendingStatusUser(null)
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update user status.'
      setError(message)
      setPendingStatusUser(null)
    } finally {
      setStatusUpdating(false)
    }
  }

  const targetNextAction =
    pendingStatusUser?.status === 'active' ? 'Deactivate' : 'Activate'

  return (
    <div className="space-y-6 erp-fade-up">
      <Card accentLeft>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1b263b]">
              User Directory
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm font-normal text-[#5d6b7f]">
              Create, inspect, update, and manage account status across the eight
              college roles.
            </p>
          </div>

          <Link
            to="/super-admin/administrator/users/create"
            className="rounded-none bg-[#3a5a40] text-white border border-[#3a5a40] hover:bg-[#314d36] px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 erp-btn-interactive self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Add New User</span>
          </Link>
        </div>
      </Card>

      {successMessage && (
        <div
          role="status"
          className="rounded-none bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/30 px-4 py-3 text-sm font-normal flex items-center justify-between gap-4"
        >
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-xs font-bold uppercase tracking-wider hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm font-normal"
        >
          {error}
        </div>
      )}

      <Card>
        <div className="space-y-4">
          <UserFilters
            search={search}
            role={roleFilter}
            status={statusFilter}
            loading={loading}
            onSearchChange={(value) => {
              setSearch(value)
              setPage(1)
            }}
            onRoleChange={(value) => {
              setRoleFilter(value)
              setPage(1)
            }}
            onStatusChange={(value) => {
              setStatusFilter(value)
              setPage(1)
            }}
            onClearFilters={handleClearFilters}
            onRefresh={() => void fetchUsers()}
          />

          <UserTable
            users={users}
            currentUserId={currentUser?.id ?? null}
            loading={loading}
            onRequestStatusToggle={(selected) => setPendingStatusUser(selected)}
          />

          <Pagination
            meta={meta}
            loading={loading}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </Card>

      <ConfirmationDialog
        open={Boolean(pendingStatusUser)}
        title={`${targetNextAction} User Account`}
        message={
          pendingStatusUser?.status === 'active'
            ? `Are you sure you want to deactivate ${pendingStatusUser.name}? Inactive users cannot sign in until reactivated.`
            : `Are you sure you want to activate ${pendingStatusUser?.name ?? 'this account'}?`
        }
        confirmLabel={targetNextAction}
        confirmVariant={
          pendingStatusUser?.status === 'active' ? 'danger' : 'primary'
        }
        loading={statusUpdating}
        onConfirm={() => void handleConfirmStatusToggle()}
        onCancel={() => setPendingStatusUser(null)}
      />
    </div>
  )
}
