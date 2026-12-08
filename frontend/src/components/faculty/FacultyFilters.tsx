import { RefreshCw, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  EMPLOYMENT_TYPES,
  type DepartmentSummary,
  type EmploymentType,
} from '@/types/faculty'
import type { ManagedAccountStatus } from '@/types/userManagement'

interface FacultyFiltersProps {
  search: string
  departmentId: string
  designation: string
  employmentType: '' | EmploymentType
  status: '' | ManagedAccountStatus
  departments: DepartmentSummary[]
  loading?: boolean
  onSearchChange: (val: string) => void
  onDepartmentChange: (val: string) => void
  onDesignationChange: (val: string) => void
  onEmploymentTypeChange: (val: '' | EmploymentType) => void
  onStatusChange: (val: '' | ManagedAccountStatus) => void
  onClearFilters: () => void
  onRefresh: () => void
}

export function FacultyFilters({
  search,
  departmentId,
  designation,
  employmentType,
  status,
  departments,
  loading = false,
  onSearchChange,
  onDepartmentChange,
  onDesignationChange,
  onEmploymentTypeChange,
  onStatusChange,
  onClearFilters,
  onRefresh,
}: FacultyFiltersProps) {
  const hasFilters = Boolean(
    search.trim() ||
      departmentId ||
      designation.trim() ||
      employmentType ||
      status,
  )

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pb-4 border-b border-[#e5e7eb]">
      <div className="lg:col-span-3">
        <label
          htmlFor="fac-search"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Search
        </label>
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-[#73808f] absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="fac-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Name, emp code, or email..."
            className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] pl-9 pr-3 py-2 text-sm text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
        </div>
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="fac-dept-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Department
        </label>
        <select
          id="fac-dept-filter"
          value={departmentId}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={String(d.id)}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="fac-desig-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Designation
        </label>
        <input
          id="fac-desig-filter"
          type="text"
          value={designation}
          onChange={(e) => onDesignationChange(e.target.value)}
          placeholder="Designation..."
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
        />
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="fac-emp-type-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Employment Type
        </label>
        <select
          id="fac-emp-type-filter"
          value={employmentType}
          onChange={(e) =>
            onEmploymentTypeChange(e.target.value as '' | EmploymentType)
          }
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
        >
          <option value="">All Types</option>
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="fac-status-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Status
        </label>
        <select
          id="fac-status-filter"
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as '' | ManagedAccountStatus)
          }
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="lg:col-span-1 flex items-end gap-1.5">
        {hasFilters && (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={onClearFilters}
            aria-label="Clear filters"
            className="px-2.5 py-2"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </Button>
        )}
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={onRefresh}
          aria-label="Refresh faculty list"
          className="px-2.5 py-2 flex-1 flex items-center justify-center"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  )
}
