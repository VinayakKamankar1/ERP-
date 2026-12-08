import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CalendarCheck2, Plus, RefreshCw, Users, X } from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { FacultyFilters } from '@/components/faculty/FacultyFilters'
import { FacultyOverviewCards } from '@/components/faculty/FacultyOverviewCards'
import { FacultyTable } from '@/components/faculty/FacultyTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmationDialog } from '@/components/users/ConfirmationDialog'
import { Pagination } from '@/components/users/Pagination'
import { useAuth } from '@/hooks/useAuth'
import { facultyService } from '@/services/facultyService'
import type { AuthUser } from '@/types/auth'
import {
  FACULTY_ATTENDANCE_STATUSES,
  type EmploymentType,
  type FacultyAttendanceRecord,
  type FacultyAttendanceStatus,
  type FacultyFormOptions,
  type FacultyOverviewStats,
  type FacultyProfile,
} from '@/types/faculty'
import type { ManagedAccountStatus, PaginationMeta } from '@/types/userManagement'

const DEFAULT_META: PaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
  from: null,
  to: null,
}

type DirectoryTab = 'directory' | 'attendance'

function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false
  if (user.permissions.includes(permission)) return true
  return user.roles.includes('Super Admin')
}

function getAttendanceBadgeVariant(
  status: FacultyAttendanceStatus,
): 'success' | 'danger' | 'neutral' {
  switch (status) {
    case 'Present':
      return 'success'
    case 'Absent':
      return 'danger'
    case 'Half Day':
    case 'Leave':
    default:
      return 'neutral'
  }
}

export function FacultyDirectoryPage() {
  const { user } = useAuth()
  const location = useLocation()
  const routeSuccess =
    (location.state as { successMessage?: string } | null)?.successMessage ??
    null

  const canCreate = hasPermission(user, 'faculty.create')
  const canUpdate = hasPermission(user, 'faculty.update')
  const canToggleStatus = hasPermission(user, 'faculty.status')
  const canViewAttendance =
    hasPermission(user, 'faculty.attendance.view') ||
    hasPermission(user, 'faculty.attendance.record')

  const [activeTab, setActiveTab] = useState<DirectoryTab>('directory')
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(routeSuccess)

  // Overview & shared options
  const [stats, setStats] = useState<FacultyOverviewStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [options, setOptions] = useState<FacultyFormOptions | null>(null)

  // Faculty directory state
  const [faculty, setFaculty] = useState<FacultyProfile[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [designation, setDesignation] = useState('')
  const [employmentType, setEmploymentType] = useState<'' | EmploymentType>('')
  const [status, setStatus] = useState<'' | ManagedAccountStatus>('')
  const [page, setPage] = useState(1)
  const [perPage] = useState(10)

  // Status toggle confirmation
  const [pendingToggle, setPendingToggle] = useState<FacultyProfile | null>(
    null,
  )
  const [toggling, setToggling] = useState(false)

  // Cross-faculty attendance tab state
  const [attendanceRecords, setAttendanceRecords] = useState<
    FacultyAttendanceRecord[]
  >([])
  const [attendanceMeta, setAttendanceMeta] =
    useState<PaginationMeta>(DEFAULT_META)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [attendanceError, setAttendanceError] = useState<string | null>(null)
  const [attFacultyId, setAttFacultyId] = useState('')
  const [attDepartmentId, setAttDepartmentId] = useState('')
  const [attFromDate, setAttFromDate] = useState('')
  const [attToDate, setAttToDate] = useState('')
  const [attStatus, setAttStatus] = useState<'' | FacultyAttendanceStatus>('')
  const [attPage, setAttPage] = useState(1)
  const [attPerPage] = useState(10)

  const loadOverviewAndOptions = useCallback(async () => {
    setStatsLoading(true)
    try {
      const [overviewData, optionsData] = await Promise.all([
        facultyService.getOverviewStats(),
        facultyService.getOptions(),
      ])
      setStats(overviewData)
      setOptions(optionsData)
    } catch {
      // Overview error should not block directory table rendering
    } finally {
      setStatsLoading(false)
    }
  }, [])

  const loadFaculty = useCallback(async () => {
    setLoading(true)
    setErrorMessage(null)

    try {
      const result = await facultyService.listFaculty({
        search: search.trim() || undefined,
        department_id: departmentId || undefined,
        designation: designation.trim() || undefined,
        employment_type: employmentType || undefined,
        status: status || undefined,
        page,
        per_page: perPage,
      })
      setFaculty(result.faculty)
      setMeta(result.meta)
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage('Unable to load faculty directory. Please try again.')
      }
      setFaculty([])
    } finally {
      setLoading(false)
    }
  }, [
    search,
    departmentId,
    designation,
    employmentType,
    status,
    page,
    perPage,
  ])

  const loadAttendance = useCallback(async () => {
    if (!canViewAttendance) return
    setAttendanceLoading(true)
    setAttendanceError(null)

    try {
      const result = await facultyService.listAllAttendance({
        faculty_id: attFacultyId || undefined,
        department_id: attDepartmentId || undefined,
        from_date: attFromDate || undefined,
        to_date: attToDate || undefined,
        status: attStatus || undefined,
        page: attPage,
        per_page: attPerPage,
      })
      setAttendanceRecords(result.attendance)
      setAttendanceMeta(result.meta)
    } catch (error) {
      if (error instanceof ApiClientError) {
        setAttendanceError(error.message)
      } else {
        setAttendanceError('Unable to load attendance records. Please try again.')
      }
      setAttendanceRecords([])
    } finally {
      setAttendanceLoading(false)
    }
  }, [
    canViewAttendance,
    attFacultyId,
    attDepartmentId,
    attFromDate,
    attToDate,
    attStatus,
    attPage,
    attPerPage,
  ])

  useEffect(() => {
    void loadOverviewAndOptions()
  }, [loadOverviewAndOptions])

  useEffect(() => {
    void loadFaculty()
  }, [loadFaculty])

  useEffect(() => {
    if (activeTab === 'attendance' && canViewAttendance) {
      void loadAttendance()
    }
  }, [activeTab, canViewAttendance, loadAttendance])

  const handleConfirmStatusToggle = async () => {
    if (!pendingToggle) return
    const nextStatus: ManagedAccountStatus =
      pendingToggle.status === 'active' ? 'inactive' : 'active'

    setToggling(true)
    setErrorMessage(null)
    try {
      await facultyService.updateStatus(pendingToggle.id, nextStatus)
      setBannerSuccess(
        `Faculty profile "${pendingToggle.full_name}" marked as ${nextStatus}.`,
      )
      setPendingToggle(null)
      await Promise.all([loadFaculty(), loadOverviewAndOptions()])
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage('Unable to update faculty status. Please try again.')
      }
    } finally {
      setToggling(false)
    }
  }

  const handleClearFilters = () => {
    setSearch('')
    setDepartmentId('')
    setDesignation('')
    setEmploymentType('')
    setStatus('')
    setPage(1)
  }

  const handleClearAttendanceFilters = () => {
    setAttFacultyId('')
    setAttDepartmentId('')
    setAttFromDate('')
    setAttToDate('')
    setAttStatus('')
    setAttPage(1)
  }

  const hasAttendanceFilters = Boolean(
    attFacultyId || attDepartmentId || attFromDate || attToDate || attStatus,
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1b263b]">
            Faculty Management
          </h1>
          <p className="mt-1 text-sm text-[#5d6b7f]">
            Manage faculty profiles, department assignments, subject
            allocations, and attendance records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canViewAttendance ? (
            <div
              role="tablist"
              aria-label="Faculty module sections"
              className="inline-flex border border-[#d5dde0] bg-[#ffffff]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'directory'}
                onClick={() => setActiveTab('directory')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  activeTab === 'directory'
                    ? 'bg-[#3a5a40] text-[#ffffff]'
                    : 'text-[#1b263b] hover:bg-[#edf1ef]'
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                Faculty Directory
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'attendance'}
                onClick={() => setActiveTab('attendance')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider border-l border-[#d5dde0] cursor-pointer transition-colors ${
                  activeTab === 'attendance'
                    ? 'bg-[#3a5a40] text-[#ffffff]'
                    : 'text-[#1b263b] hover:bg-[#edf1ef]'
                }`}
              >
                <CalendarCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                Faculty Attendance
              </button>
            </div>
          ) : null}

          {canCreate ? (
            <Link
              to="/super-admin/operations/faculty/create"
              className="inline-flex items-center justify-center gap-2 rounded-none px-4 py-2 text-sm font-medium bg-[#3a5a40] text-[#ffffff] hover:bg-[#314d36] transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Faculty Profile
            </Link>
          ) : null}
        </div>
      </div>

      {bannerSuccess ? (
        <div
          role="status"
          className="border border-[#588157] bg-[#dce7d8] px-4 py-3 text-sm text-[#1b263b] flex items-center justify-between gap-4"
        >
          <span>{bannerSuccess}</span>
          <button
            type="button"
            onClick={() => setBannerSuccess(null)}
            className="text-xs font-bold uppercase tracking-wider text-[#3a5a40] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <FacultyOverviewCards stats={stats} loading={statsLoading} />

      {activeTab === 'directory' ? (
        <Card
          title="Faculty Directory"
          subtitle="Search and filter academic staff across departments, designations, and employment types."
          accentLeft
        >
          <div className="space-y-4">
            <FacultyFilters
              search={search}
              departmentId={departmentId}
              designation={designation}
              employmentType={employmentType}
              status={status}
              departments={options?.departments ?? []}
              loading={loading}
              onSearchChange={(val) => {
                setSearch(val)
                setPage(1)
              }}
              onDepartmentChange={(val) => {
                setDepartmentId(val)
                setPage(1)
              }}
              onDesignationChange={(val) => {
                setDesignation(val)
                setPage(1)
              }}
              onEmploymentTypeChange={(val) => {
                setEmploymentType(val)
                setPage(1)
              }}
              onStatusChange={(val) => {
                setStatus(val)
                setPage(1)
              }}
              onClearFilters={handleClearFilters}
              onRefresh={() => {
                void Promise.all([loadFaculty(), loadOverviewAndOptions()])
              }}
            />

            {errorMessage ? (
              <div
                role="alert"
                className="border border-[#8f5048] bg-[#f2e1de] px-4 py-3 text-sm text-[#8f5048] flex items-center justify-between gap-4"
              >
                <span>{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => void loadFaculty()}
                  className="text-xs font-bold uppercase tracking-wider underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : null}

            <FacultyTable
              faculty={faculty}
              loading={loading}
              canUpdate={canUpdate}
              canToggleStatus={canToggleStatus}
              onRequestStatusToggle={setPendingToggle}
            />

            <Pagination
              meta={meta}
              onPageChange={setPage}
              loading={loading}
              itemLabel="faculty"
            />
          </div>
        </Card>
      ) : (
        <Card
          title="Faculty Attendance Register"
          subtitle="Filter attendance logs across all faculty members and departments."
          accentLeft
        >
          <div className="space-y-4">
            <div className="bg-[#f7f9f8] border border-[#e5e7eb] p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                <div>
                  <label
                    htmlFor="att-filter-faculty"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Faculty
                  </label>
                  <select
                    id="att-filter-faculty"
                    value={attFacultyId}
                    onChange={(e) => {
                      setAttFacultyId(e.target.value)
                      setAttPage(1)
                    }}
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  >
                    <option value="">All Faculty</option>
                    {(options?.faculty_list ?? []).map((item) => (
                      <option key={item.id} value={String(item.id)}>
                        {item.full_name} ({item.faculty_code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="att-filter-department"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Department
                  </label>
                  <select
                    id="att-filter-department"
                    value={attDepartmentId}
                    onChange={(e) => {
                      setAttDepartmentId(e.target.value)
                      setAttPage(1)
                    }}
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  >
                    <option value="">All Departments</option>
                    {(options?.departments ?? []).map((dept) => (
                      <option key={dept.id} value={String(dept.id)}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="att-filter-from"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    From Date
                  </label>
                  <input
                    id="att-filter-from"
                    type="date"
                    value={attFromDate}
                    onChange={(e) => {
                      setAttFromDate(e.target.value)
                      setAttPage(1)
                    }}
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="att-filter-to"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    To Date
                  </label>
                  <input
                    id="att-filter-to"
                    type="date"
                    value={attToDate}
                    onChange={(e) => {
                      setAttToDate(e.target.value)
                      setAttPage(1)
                    }}
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="att-filter-status"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="att-filter-status"
                    value={attStatus}
                    onChange={(e) => {
                      setAttStatus(e.target.value as '' | FacultyAttendanceStatus)
                      setAttPage(1)
                    }}
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  >
                    <option value="">All Statuses</option>
                    {FACULTY_ATTENDANCE_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end gap-2">
                  {hasAttendanceFilters ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleClearAttendanceFilters}
                      className="inline-flex items-center gap-1.5 px-3 py-2"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      Clear
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void loadAttendance()}
                    disabled={attendanceLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-2"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${attendanceLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    Refresh
                  </Button>
                </div>
              </div>
            </div>

            {attendanceError ? (
              <div
                role="alert"
                className="border border-[#8f5048] bg-[#f2e1de] px-4 py-3 text-sm text-[#8f5048] flex items-center justify-between gap-4"
              >
                <span>{attendanceError}</span>
                <button
                  type="button"
                  onClick={() => void loadAttendance()}
                  className="text-xs font-bold uppercase tracking-wider underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : null}

            {attendanceLoading && attendanceRecords.length === 0 ? (
              <div
                role="status"
                className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-10 text-center text-sm text-[#5d6b7f]"
              >
                Loading attendance records...
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#e5e7eb]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
                      <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                        Faculty Name
                      </th>
                      <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                        Date
                      </th>
                      <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                        Status
                      </th>
                      <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                        Check In
                      </th>
                      <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                        Check Out
                      </th>
                      <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                        Remarks
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e7eb] bg-[#ffffff]">
                    {attendanceRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-10 text-center text-sm text-[#5d6b7f]"
                        >
                          No attendance records found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      attendanceRecords.map((record) => (
                        <tr
                          key={record.id}
                          className="hover:bg-[#f7f9f8] transition-colors"
                        >
                          <td className="px-4 py-3 text-sm text-[#1b263b]">
                            <Link
                              to={`/super-admin/operations/faculty/${record.faculty_id}`}
                              className="font-semibold text-[#3a5a40] hover:underline"
                            >
                              {record.faculty_name ??
                                `Faculty #${record.faculty_id}`}
                            </Link>
                            {record.faculty_code ? (
                              <div className="text-xs font-mono text-[#5d6b7f]">
                                {record.faculty_code}
                              </div>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-sm text-[#1b263b]">
                            {record.attendance_date}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <Badge
                              variant={getAttendanceBadgeVariant(record.status)}
                            >
                              {record.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-[#5d6b7f]">
                            {record.check_in_time ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-[#5d6b7f]">
                            {record.check_out_time ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-sm text-[#5d6b7f]">
                            {record.remarks ?? '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              meta={attendanceMeta}
              onPageChange={setAttPage}
              loading={attendanceLoading}
              itemLabel="records"
            />
          </div>
        </Card>
      )}

      <ConfirmationDialog
        open={Boolean(pendingToggle)}
        title={
          pendingToggle?.status === 'active'
            ? 'Deactivate Faculty Profile'
            : 'Activate Faculty Profile'
        }
        message={
          pendingToggle
            ? `Are you sure you want to mark "${pendingToggle.full_name}" (${pendingToggle.faculty_code}) as ${
                pendingToggle.status === 'active' ? 'Inactive' : 'Active'
              }?`
            : ''
        }
        confirmLabel={
          pendingToggle?.status === 'active' ? 'Deactivate' : 'Activate'
        }
        confirmVariant={
          pendingToggle?.status === 'active' ? 'danger' : 'primary'
        }
        loading={toggling}
        onConfirm={() => void handleConfirmStatusToggle()}
        onCancel={() => {
          if (!toggling) setPendingToggle(null)
        }}
      />
    </div>
  )
}
