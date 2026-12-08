import { RefreshCw, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { COLLEGE_ROLES, type ManagedAccountStatus } from '@/types/userManagement'

interface UserFiltersProps {
  search: string
  role: string
  status: '' | ManagedAccountStatus
  loading?: boolean
  onSearchChange: (value: string) => void
  onRoleChange: (value: string) => void
  onStatusChange: (value: '' | ManagedAccountStatus) => void
  onClearFilters: () => void
  onRefresh: () => void
}

export function UserFilters({
  search,
  role,
  status,
  loading = false,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onClearFilters,
  onRefresh,
}: UserFiltersProps) {
  const hasFilters = Boolean(search.trim() || role || status)

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pb-4 border-b border-[#e5e7eb]">
      <div className="md:col-span-5">
        <label
          htmlFor="user-search"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Search Users
        </label>
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-[#73808f] absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="user-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Name, email, mobile, or reference..."
            className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] pl-9 pr-3 py-2 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
        </div>
      </div>

      <div className="md:col-span-3">
        <label
          htmlFor="role-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Role
        </label>
        <select
          id="role-filter"
          value={role}
          onChange={(e) => onRoleChange(e.target.value)}
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
        >
          <option value="">All Roles</option>
          {COLLEGE_ROLES.map((roleName) => (
            <option key={roleName} value={roleName}>
              {roleName}
            </option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2">
        <label
          htmlFor="status-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Status
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as '' | ManagedAccountStatus)
          }
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="md:col-span-2 flex items-end gap-2">
        {hasFilters && (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 flex-1 justify-center"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </Button>
        )}
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={onRefresh}
          aria-label="Refresh user directory"
          className="inline-flex items-center gap-1.5 flex-1 justify-center"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </Button>
      </div>
    </div>
  )
}
