import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { Card } from '@/components/ui/Card'
import { AdmissionFilters } from '@/components/admissions/AdmissionFilters'
import { AdmissionOverviewCards } from '@/components/admissions/AdmissionOverviewCards'
import { AdmissionTable } from '@/components/admissions/AdmissionTable'
import { Pagination } from '@/components/users/Pagination'
import { useAuth } from '@/hooks/useAuth'
import { admissionService } from '@/services/admissionService'
import type {
  AdmissionApplication,
  AdmissionOverviewStats,
  AdmissionStatus,
} from '@/types/admissions'
import type { AuthUser } from '@/types/auth'
import type { PaginationMeta } from '@/types/userManagement'

const DEFAULT_META: PaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
  from: null,
  to: null,
}

function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false
  if (user.permissions.includes(permission)) return true
  return user.roles.includes('Super Admin')
}

export function AdmissionsListPage() {
  const { user } = useAuth()
  const location = useLocation()
  const routeSuccess =
    (location.state as { successMessage?: string } | null)?.successMessage ??
    null

  const [stats, setStats] = useState<AdmissionOverviewStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [applications, setApplications] = useState<AdmissionApplication[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META)

  const [search, setSearch] = useState('')
  const [academicYear, setAcademicYear] = useState('')
  const [department, setDepartment] = useState('')
  const [course, setCourse] = useState('')
  const [statusFilter, setStatusFilter] = useState<'' | AdmissionStatus>('')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(
    routeSuccess,
  )

  const canCreate = hasPermission(user, 'admissions.create')
  const canUpdate = hasPermission(user, 'admissions.update')
  const canReview = hasPermission(user, 'admissions.review')

  const fetchOverview = useCallback(async () => {
    setStatsLoading(true)
    try {
      const data = await admissionService.getOverviewStats()
      setStats(data)
    } catch {
      // List error banner reports API failures cleanly
    } finally {
      setStatsLoading(false)
    }
  }, [])

  const fetchApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await admissionService.listApplications({
        search,
        academic_year: academicYear,
        department,
        course,
        status: statusFilter,
        page,
        per_page: 10,
      })
      setApplications(response.applications)
      setMeta(response.meta)
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load admission applications.',
      )
    } finally {
      setLoading(false)
    }
  }, [search, academicYear, department, course, statusFilter, page])

  useEffect(() => {
    void fetchOverview()
  }, [fetchOverview])

  useEffect(() => {
    void fetchApplications()
  }, [fetchApplications])

  const handleClearFilters = () => {
    setSearch('')
    setAcademicYear('')
    setDepartment('')
    setCourse('')
    setStatusFilter('')
    setPage(1)
  }

  const handleRefresh = () => {
    void fetchOverview()
    void fetchApplications()
  }

  return (
    <div className="space-y-6 erp-fade-up">
      <Card accentLeft>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1b263b]">
              Admissions Management
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm font-normal text-[#5d6b7f]">
              Manage admission applications, document verification, and review
              decisions.
            </p>
          </div>

          {canCreate && (
            <Link
              to="/super-admin/administrator/admissions/create"
              className="rounded-none bg-[#3a5a40] text-white border border-[#3a5a40] hover:bg-[#314d36] px-4 py-2.5 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 erp-btn-interactive self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Application</span>
            </Link>
          )}
        </div>
      </Card>

      <AdmissionOverviewCards stats={stats} loading={statsLoading} />

      {successMessage && (
        <div
          role="status"
          className="rounded-none bg-[#dce7d8] text-[#3a5a40] border border-[#3a5a40]/30 px-4 py-3 text-sm flex items-center justify-between gap-4"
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
          className="rounded-none bg-[#f2e1de] text-[#8f5048] border border-[#8f5048]/30 px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}

      <Card>
        <div className="space-y-4">
          <AdmissionFilters
            search={search}
            academicYear={academicYear}
            department={department}
            course={course}
            status={statusFilter}
            loading={loading}
            onSearchChange={(val) => {
              setSearch(val)
              setPage(1)
            }}
            onAcademicYearChange={(val) => {
              setAcademicYear(val)
              setPage(1)
            }}
            onDepartmentChange={(val) => {
              setDepartment(val)
              setPage(1)
            }}
            onCourseChange={(val) => {
              setCourse(val)
              setPage(1)
            }}
            onStatusChange={(val) => {
              setStatusFilter(val)
              setPage(1)
            }}
            onClearFilters={handleClearFilters}
            onRefresh={handleRefresh}
          />

          <AdmissionTable
            applications={applications}
            loading={loading}
            canUpdate={canUpdate}
            canReview={canReview}
          />

          <Pagination
            meta={meta}
            loading={loading}
            itemLabel="applications"
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </Card>
    </div>
  )
}
