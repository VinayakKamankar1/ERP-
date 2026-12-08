import { RefreshCw, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ADMISSION_STATUSES, type AdmissionStatus } from '@/types/admissions'

interface AdmissionFiltersProps {
  search: string
  academicYear: string
  department: string
  course: string
  status: '' | AdmissionStatus
  loading?: boolean
  onSearchChange: (value: string) => void
  onAcademicYearChange: (value: string) => void
  onDepartmentChange: (value: string) => void
  onCourseChange: (value: string) => void
  onStatusChange: (value: '' | AdmissionStatus) => void
  onClearFilters: () => void
  onRefresh: () => void
}

export function AdmissionFilters({
  search,
  academicYear,
  department,
  course,
  status,
  loading = false,
  onSearchChange,
  onAcademicYearChange,
  onDepartmentChange,
  onCourseChange,
  onStatusChange,
  onClearFilters,
  onRefresh,
}: AdmissionFiltersProps) {
  const hasFilters = Boolean(
    search.trim() ||
      academicYear.trim() ||
      department.trim() ||
      course.trim() ||
      status,
  )

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pb-4 border-b border-[#e5e7eb]">
      <div className="lg:col-span-3">
        <label
          htmlFor="adm-search"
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
            id="adm-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="App #, name, or email..."
            className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] pl-9 pr-3 py-2 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
          />
        </div>
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="adm-year-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Academic Year
        </label>
        <input
          id="adm-year-filter"
          type="text"
          value={academicYear}
          onChange={(e) => onAcademicYearChange(e.target.value)}
          placeholder="e.g. 2026-2027"
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
        />
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="adm-dept-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Department
        </label>
        <input
          id="adm-dept-filter"
          type="text"
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
          placeholder="Department..."
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
        />
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="adm-course-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Course
        </label>
        <input
          id="adm-course-filter"
          type="text"
          value={course}
          onChange={(e) => onCourseChange(e.target.value)}
          placeholder="Course..."
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] placeholder:text-[#73808f] focus:outline-none focus:border-[#3a5a40]"
        />
      </div>

      <div className="lg:col-span-2">
        <label
          htmlFor="adm-status-filter"
          className="block text-xs font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
        >
          Status
        </label>
        <select
          id="adm-status-filter"
          value={status}
          onChange={(e) =>
            onStatusChange(e.target.value as '' | AdmissionStatus)
          }
          className="rounded-none w-full bg-[#f7f9f8] border border-[#d5dde0] px-3 py-2 text-sm font-normal text-[#1b263b] focus:outline-none focus:border-[#3a5a40]"
        >
          <option value="">All Statuses</option>
          {ADMISSION_STATUSES.map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {statusOption}
            </option>
          ))}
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
            title="Clear filters"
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
          aria-label="Refresh applications"
          title="Refresh applications"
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
