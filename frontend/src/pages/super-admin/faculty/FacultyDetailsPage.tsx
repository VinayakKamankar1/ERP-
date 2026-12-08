import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarCheck2,
  Pencil,
  Power,
} from 'lucide-react'
import { ApiClientError } from '@/api/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmationDialog } from '@/components/users/ConfirmationDialog'
import { Pagination } from '@/components/users/Pagination'
import { StatusBadge } from '@/components/users/StatusBadge'
import { useAuth } from '@/hooks/useAuth'
import { facultyService } from '@/services/facultyService'
import type { AuthUser } from '@/types/auth'
import {
  FACULTY_ATTENDANCE_STATUSES,
  type FacultyAttendanceRecord,
  type FacultyAttendanceStatus,
  type FacultyFormOptions,
  type FacultyProfile,
  type FacultySubjectAssignment,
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

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-2 border-b border-[#e5e7eb] last:border-b-0 flex flex-col sm:flex-row sm:justify-between gap-1">
      <dt className="text-xs font-bold uppercase tracking-wider text-[#5d6b7f]">
        {label}
      </dt>
      <dd className="text-sm font-medium text-[#1b263b] sm:text-right">
        {value}
      </dd>
    </div>
  )
}

export function FacultyDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const location = useLocation()
  const routeSuccess =
    (location.state as { successMessage?: string } | null)?.successMessage ??
    null

  const canUpdate = hasPermission(user, 'faculty.update')
  const canToggleStatus = hasPermission(user, 'faculty.status')
  const canAssignDept = hasPermission(user, 'faculty.departments.assign')
  const canAssignSubject = hasPermission(user, 'faculty.subjects.assign')
  const canViewAttendance =
    hasPermission(user, 'faculty.attendance.view') ||
    hasPermission(user, 'faculty.attendance.record')
  const canRecordAttendance = hasPermission(user, 'faculty.attendance.record')

  const [profile, setProfile] = useState<FacultyProfile | null>(null)
  const [options, setOptions] = useState<FacultyFormOptions | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [bannerSuccess, setBannerSuccess] = useState<string | null>(routeSuccess)
  const [actionError, setActionError] = useState<string | null>(null)

  // Profile status dialog
  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false)
  const [togglingStatus, setTogglingStatus] = useState(false)

  // Assign Department form state
  const [deptId, setDeptId] = useState('')
  const [deptIsPrimary, setDeptIsPrimary] = useState(false)
  const [deptDesignation, setDeptDesignation] = useState('')
  const [assigningDept, setAssigningDept] = useState(false)

  // Assign Subject form state
  const [subjDeptId, setSubjDeptId] = useState('')
  const [subjId, setSubjId] = useState('')
  const [academicYear, setAcademicYear] = useState('2025-2026')
  const [assigningSubject, setAssigningSubject] = useState(false)
  const [pendingDeactivateSubj, setPendingDeactivateSubj] =
    useState<FacultySubjectAssignment | null>(null)
  const [deactivatingSubject, setDeactivatingSubject] = useState(false)

  // Attendance state
  const [attendance, setAttendance] = useState<FacultyAttendanceRecord[]>([])
  const [attMeta, setAttMeta] = useState<PaginationMeta>(DEFAULT_META)
  const [attLoading, setAttLoading] = useState(false)
  const [attFromDate, setAttFromDate] = useState('')
  const [attToDate, setAttToDate] = useState('')
  const [attStatusFilter, setAttStatusFilter] = useState<
    '' | FacultyAttendanceStatus
  >('')
  const [attPage, setAttPage] = useState(1)
  const [attPerPage] = useState(10)

  // Record attendance form state
  const [recDate, setRecDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  )
  const [recStatus, setRecStatus] = useState<FacultyAttendanceStatus>('Present')
  const [recCheckIn, setRecCheckIn] = useState('09:00')
  const [recCheckOut, setRecCheckOut] = useState('17:00')
  const [recRemarks, setRecRemarks] = useState('')
  const [recordingAtt, setRecordingAtt] = useState(false)

  const loadProfileAndOptions = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setLoadError(null)
    try {
      const [profileData, optionsData] = await Promise.all([
        facultyService.getFaculty(id),
        canAssignDept || canAssignSubject
          ? facultyService.getOptions()
          : Promise.resolve(null),
      ])
      setProfile(profileData)
      setOptions(optionsData)
      setDeptDesignation(profileData.designation)
    } catch (error) {
      if (error instanceof ApiClientError) {
        setLoadError(error.message)
      } else {
        setLoadError('Unable to load faculty profile.')
      }
    } finally {
      setLoading(false)
    }
  }, [id, canAssignDept, canAssignSubject])

  const loadAttendance = useCallback(async () => {
    if (!id || !canViewAttendance) return
    setAttLoading(true)
    try {
      const result = await facultyService.listFacultyAttendance(id, {
        from_date: attFromDate || undefined,
        to_date: attToDate || undefined,
        status: attStatusFilter || undefined,
        page: attPage,
        per_page: attPerPage,
      })
      setAttendance(result.attendance)
      setAttMeta(result.meta)
    } catch {
      setAttendance([])
    } finally {
      setAttLoading(false)
    }
  }, [
    id,
    canViewAttendance,
    attFromDate,
    attToDate,
    attStatusFilter,
    attPage,
    attPerPage,
  ])

  useEffect(() => {
    void loadProfileAndOptions()
  }, [loadProfileAndOptions])

  useEffect(() => {
    void loadAttendance()
  }, [loadAttendance])

  const handleToggleProfileStatus = async () => {
    if (!profile) return
    const nextStatus: ManagedAccountStatus =
      profile.status === 'active' ? 'inactive' : 'active'
    setTogglingStatus(true)
    setActionError(null)
    try {
      await facultyService.updateStatus(profile.id, nextStatus)
      setConfirmStatusOpen(false)
      setBannerSuccess(`Faculty profile status updated to ${nextStatus}.`)
      await loadProfileAndOptions()
    } catch (error) {
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : 'Unable to update faculty status.',
      )
    } finally {
      setTogglingStatus(false)
    }
  }

  const handleAssignDepartment = async (e: FormEvent) => {
    e.preventDefault()
    if (!profile || !deptId) return

    setAssigningDept(true)
    setActionError(null)
    try {
      await facultyService.assignDepartment(profile.id, {
        department_id: Number(deptId),
        is_primary: deptIsPrimary,
        designation: deptDesignation.trim() || undefined,
      })
      setBannerSuccess('Department assignment recorded successfully.')
      setDeptId('')
      setDeptIsPrimary(false)
      await loadProfileAndOptions()
    } catch (error) {
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : 'Unable to assign department.',
      )
    } finally {
      setAssigningDept(false)
    }
  }

  const handleAssignSubject = async (e: FormEvent) => {
    e.preventDefault()
    if (!profile || !subjDeptId || !subjId || !academicYear.trim()) return

    setAssigningSubject(true)
    setActionError(null)
    try {
      await facultyService.assignSubject(profile.id, {
        department_id: Number(subjDeptId),
        subject_id: Number(subjId),
        academic_year: academicYear.trim(),
      })
      setBannerSuccess('Subject assignment recorded successfully.')
      setSubjId('')
      await loadProfileAndOptions()
    } catch (error) {
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : 'Unable to assign subject.',
      )
    } finally {
      setAssigningSubject(false)
    }
  }

  const handleDeactivateSubject = async () => {
    if (!profile || !pendingDeactivateSubj) return
    setDeactivatingSubject(true)
    setActionError(null)
    try {
      await facultyService.deactivateSubject(
        profile.id,
        pendingDeactivateSubj.id,
      )
      setPendingDeactivateSubj(null)
      setBannerSuccess('Subject assignment deactivated.')
      await loadProfileAndOptions()
    } catch (error) {
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : 'Unable to deactivate subject assignment.',
      )
    } finally {
      setDeactivatingSubject(false)
    }
  }

  const handleRecordAttendance = async (e: FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setRecordingAtt(true)
    setActionError(null)
    try {
      await facultyService.recordAttendance(profile.id, {
        attendance_date: recDate,
        status: recStatus,
        check_in_time: recCheckIn || null,
        check_out_time: recCheckOut || null,
        remarks: recRemarks.trim() || null,
      })
      setBannerSuccess(`Attendance recorded for ${recDate} (${recStatus}).`)
      setRecRemarks('')
      await loadAttendance()
    } catch (error) {
      setActionError(
        error instanceof ApiClientError
          ? error.message
          : 'Unable to record attendance.',
      )
    } finally {
      setRecordingAtt(false)
    }
  }

  const availableSubjects = (options?.subjects ?? []).filter(
    (s) => !subjDeptId || String(s.department_id) === subjDeptId,
  )

  if (loading) {
    return (
      <div
        role="status"
        className="border border-[#e5e7eb] bg-[#f7f9f8] px-4 py-12 text-center text-sm text-[#5d6b7f]"
      >
        Loading faculty profile...
      </div>
    )
  }

  if (loadError || !profile) {
    return (
      <div className="space-y-4">
        <Link
          to="/super-admin/operations/faculty"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3a5a40] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Faculty Directory
        </Link>
        <div
          role="alert"
          className="border border-[#8f5048] bg-[#f2e1de] px-4 py-3 text-sm text-[#8f5048]"
        >
          {loadError ?? 'Faculty profile not found.'}
        </div>
      </div>
    )
  }

  const departmentAssignments = profile.department_assignments ?? []
  const subjectAssignments = profile.subject_assignments ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/super-admin/operations/faculty"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3a5a40] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Faculty Directory
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-[#1b263b]">
              {profile.full_name}
            </h1>
            <StatusBadge status={profile.status} />
          </div>
          <p className="mt-1 text-sm text-[#5d6b7f]">
            Faculty ID:{' '}
            <span className="font-mono font-semibold text-[#1b263b]">
              {profile.faculty_code}
            </span>{' '}
            · Employee Code:{' '}
            <span className="font-mono font-semibold text-[#1b263b]">
              {profile.employee_code}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canUpdate ? (
            <Link
              to={`/super-admin/operations/faculty/${profile.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#1b263b] hover:bg-[#edf1ef]"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              Edit Profile
            </Link>
          ) : null}

          {canToggleStatus ? (
            <Button
              type="button"
              variant={profile.status === 'active' ? 'danger' : 'primary'}
              onClick={() => setConfirmStatusOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2"
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {profile.status === 'active' ? 'Deactivate' : 'Activate'}
            </Button>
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

      {actionError ? (
        <div
          role="alert"
          className="border border-[#8f5048] bg-[#f2e1de] px-4 py-3 text-sm text-[#8f5048]"
        >
          {actionError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Personal Information" accentLeft>
          <dl>
            <DetailRow label="Full Name" value={profile.full_name} />
            <DetailRow label="Email" value={profile.email} />
            <DetailRow label="Date of Birth" value={profile.date_of_birth} />
            <DetailRow label="Gender" value={profile.gender} />
            <DetailRow
              label="Mobile Number"
              value={profile.mobile_number ?? 'Not provided'}
            />
            <DetailRow
              label="Emergency Contact"
              value={profile.emergency_contact}
            />
            <DetailRow label="Address" value={profile.address} />
          </dl>
        </Card>

        <Card title="Professional Information" accentLeft>
          <dl>
            <DetailRow label="Faculty ID" value={profile.faculty_code} />
            <DetailRow label="Employee Code" value={profile.employee_code} />
            <DetailRow label="Designation" value={profile.designation} />
            <DetailRow label="Employment Type" value={profile.employment_type} />
            <DetailRow label="Qualification" value={profile.qualification} />
            <DetailRow label="Specialization" value={profile.specialization} />
            <DetailRow
              label="Experience"
              value={`${profile.experience_years} years`}
            />
            <DetailRow label="Date of Joining" value={profile.date_of_joining} />
            <DetailRow
              label="Profile Photo"
              value={profile.has_profile_photo ? 'Uploaded' : 'Not uploaded'}
            />
          </dl>
        </Card>
      </div>

      {/* Department Assignments */}
      <Card
        title="Department Assignments"
        subtitle="Current primary and additional department allocations along with historical assignments."
        accentLeft
      >
        <div className="space-y-4">
          {canAssignDept ? (
            <form
              onSubmit={(e) => void handleAssignDepartment(e)}
              className="bg-[#f7f9f8] border border-[#e5e7eb] p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3a5a40]">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                Assign Department
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label
                    htmlFor="assign-dept-select"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Department
                  </label>
                  <select
                    id="assign-dept-select"
                    value={deptId}
                    onChange={(e) => setDeptId(e.target.value)}
                    required
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  >
                    <option value="">Select department</option>
                    {(options?.departments ?? []).map((dept) => (
                      <option key={dept.id} value={String(dept.id)}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="assign-dept-designation"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Department Designation
                  </label>
                  <input
                    id="assign-dept-designation"
                    type="text"
                    value={deptDesignation}
                    onChange={(e) => setDeptDesignation(e.target.value)}
                    placeholder="Optional override"
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-[#1b263b] py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deptIsPrimary}
                    onChange={(e) => setDeptIsPrimary(e.target.checked)}
                    className="rounded-none border-[#d5dde0]"
                  />
                  Set as Primary Department
                </label>

                <div>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={assigningDept || !deptId}
                  >
                    {assigningDept ? 'Assigning...' : 'Assign Department'}
                  </Button>
                </div>
              </div>
            </form>
          ) : null}

          <div className="overflow-x-auto border border-[#e5e7eb]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Department
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Role
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Designation
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Effective Dates
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] bg-[#ffffff]">
                {departmentAssignments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-[#5d6b7f]"
                    >
                      No department assignments recorded yet.
                    </td>
                  </tr>
                ) : (
                  departmentAssignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td className="px-4 py-3 text-sm font-medium text-[#1b263b]">
                        {assignment.department?.name ??
                          `Department #${assignment.department_id}`}
                        {assignment.department?.code ? (
                          <span className="ml-2 text-xs font-mono text-[#5d6b7f]">
                            ({assignment.department.code})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Badge
                          variant={assignment.is_primary ? 'success' : 'neutral'}
                        >
                          {assignment.is_primary ? 'Primary' : 'Additional'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-[#5d6b7f]">
                        {assignment.designation ?? profile.designation}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#5d6b7f]">
                        {assignment.assigned_from}
                        {assignment.assigned_to
                          ? ` to ${assignment.assigned_to}`
                          : ' to Present'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Badge
                          variant={assignment.is_active ? 'success' : 'neutral'}
                        >
                          {assignment.is_active ? 'Active' : 'Historical'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* Subject Assignments */}
      <Card
        title="Subject Assignments"
        subtitle="Active and historical subject allocations per academic year."
        accentLeft
      >
        <div className="space-y-4">
          {canAssignSubject ? (
            <form
              onSubmit={(e) => void handleAssignSubject(e)}
              className="bg-[#f7f9f8] border border-[#e5e7eb] p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3a5a40]">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                Assign Subject
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <div>
                  <label
                    htmlFor="assign-subj-dept"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Department
                  </label>
                  <select
                    id="assign-subj-dept"
                    value={subjDeptId}
                    onChange={(e) => {
                      setSubjDeptId(e.target.value)
                      setSubjId('')
                    }}
                    required
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  >
                    <option value="">Select department</option>
                    {(options?.departments ?? []).map((dept) => (
                      <option key={dept.id} value={String(dept.id)}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="assign-subj-select"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Subject
                  </label>
                  <select
                    id="assign-subj-select"
                    value={subjId}
                    onChange={(e) => setSubjId(e.target.value)}
                    required
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  >
                    <option value="">Select subject</option>
                    {availableSubjects.map((subj) => (
                      <option key={subj.id} value={String(subj.id)}>
                        {subj.name} ({subj.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="assign-subj-year"
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                  >
                    Academic Year
                  </label>
                  <input
                    id="assign-subj-year"
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    placeholder="2025-2026"
                    required
                    className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                  />
                </div>

                <div>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={assigningSubject || !subjDeptId || !subjId}
                  >
                    {assigningSubject ? 'Assigning...' : 'Assign Subject'}
                  </Button>
                </div>
              </div>
            </form>
          ) : null}

          <div className="overflow-x-auto border border-[#e5e7eb]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Subject
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Department
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Academic Year
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Period
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b]">
                    Status
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#1b263b] text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] bg-[#ffffff]">
                {subjectAssignments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-[#5d6b7f]"
                    >
                      No subject assignments recorded yet.
                    </td>
                  </tr>
                ) : (
                  subjectAssignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td className="px-4 py-3 text-sm font-medium text-[#1b263b]">
                        {assignment.subject?.name ??
                          `Subject #${assignment.subject_id}`}
                        {assignment.subject?.code ? (
                          <span className="ml-2 text-xs font-mono text-[#5d6b7f]">
                            ({assignment.subject.code})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#5d6b7f]">
                        {assignment.department?.name ??
                          `Department #${assignment.department_id}`}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-[#1b263b]">
                        {assignment.academic_year}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#5d6b7f]">
                        {assignment.assigned_from}
                        {assignment.assigned_to
                          ? ` to ${assignment.assigned_to}`
                          : ' to Present'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Badge
                          variant={assignment.is_active ? 'success' : 'neutral'}
                        >
                          {assignment.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {canAssignSubject && assignment.is_active ? (
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setPendingDeactivateSubj(assignment)}
                            className="px-3 py-1.5"
                          >
                            Deactivate
                          </Button>
                        ) : (
                          <span className="text-xs text-[#73808f]">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* Attendance Records */}
      {canViewAttendance ? (
        <Card
          title="Attendance Records"
          subtitle="Daily attendance history and check-in/check-out records for this faculty member."
          accentLeft
        >
          <div className="space-y-4">
            {canRecordAttendance ? (
              <form
                onSubmit={(e) => void handleRecordAttendance(e)}
                className="bg-[#f7f9f8] border border-[#e5e7eb] p-4 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3a5a40]">
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                  Record Attendance
                </div>
                <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                  <div>
                    <label
                      htmlFor="rec-att-date"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                    >
                      Date
                    </label>
                    <input
                      id="rec-att-date"
                      type="date"
                      value={recDate}
                      onChange={(e) => setRecDate(e.target.value)}
                      required
                      className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rec-att-status"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                    >
                      Status
                    </label>
                    <select
                      id="rec-att-status"
                      value={recStatus}
                      onChange={(e) =>
                        setRecStatus(e.target.value as FacultyAttendanceStatus)
                      }
                      className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                    >
                      {FACULTY_ATTENDANCE_STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="rec-att-in"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                    >
                      Check In
                    </label>
                    <input
                      id="rec-att-in"
                      type="time"
                      value={recCheckIn}
                      onChange={(e) => setRecCheckIn(e.target.value)}
                      className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rec-att-out"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                    >
                      Check Out
                    </label>
                    <input
                      id="rec-att-out"
                      type="time"
                      value={recCheckOut}
                      onChange={(e) => setRecCheckOut(e.target.value)}
                      className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rec-att-remarks"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                    >
                      Remarks
                    </label>
                    <input
                      id="rec-att-remarks"
                      type="text"
                      value={recRemarks}
                      onChange={(e) => setRecRemarks(e.target.value)}
                      placeholder="Optional note"
                      className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-2 text-sm text-[#1b263b] focus:border-[#3a5a40] focus:outline-none"
                    />
                  </div>

                  <div>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={recordingAtt}
                    >
                      {recordingAtt ? 'Saving...' : 'Save Attendance'}
                    </Button>
                  </div>
                </div>
              </form>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[#f7f9f8] border border-[#e5e7eb] p-3">
              <div>
                <label
                  htmlFor="detail-att-from"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                >
                  From Date
                </label>
                <input
                  id="detail-att-from"
                  type="date"
                  value={attFromDate}
                  onChange={(e) => {
                    setAttFromDate(e.target.value)
                    setAttPage(1)
                  }}
                  className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-1.5 text-sm text-[#1b263b]"
                />
              </div>
              <div>
                <label
                  htmlFor="detail-att-to"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                >
                  To Date
                </label>
                <input
                  id="detail-att-to"
                  type="date"
                  value={attToDate}
                  onChange={(e) => {
                    setAttToDate(e.target.value)
                    setAttPage(1)
                  }}
                  className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-1.5 text-sm text-[#1b263b]"
                />
              </div>
              <div>
                <label
                  htmlFor="detail-att-status"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#5d6b7f] mb-1"
                >
                  Status
                </label>
                <select
                  id="detail-att-status"
                  value={attStatusFilter}
                  onChange={(e) => {
                    setAttStatusFilter(
                      e.target.value as '' | FacultyAttendanceStatus,
                    )
                    setAttPage(1)
                  }}
                  className="w-full rounded-none border border-[#d5dde0] bg-[#ffffff] px-3 py-1.5 text-sm text-[#1b263b]"
                >
                  <option value="">All Statuses</option>
                  {FACULTY_ATTENDANCE_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setAttFromDate('')
                    setAttToDate('')
                    setAttStatusFilter('')
                    setAttPage(1)
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#e5e7eb]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f9f8] border-b border-[#e5e7eb]">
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
                  {attendance.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-sm text-[#5d6b7f]"
                      >
                        No attendance records found.
                      </td>
                    </tr>
                  ) : (
                    attendance.map((record) => (
                      <tr key={record.id}>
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

            <Pagination
              meta={attMeta}
              onPageChange={setAttPage}
              loading={attLoading}
              itemLabel="records"
            />
          </div>
        </Card>
      ) : null}

      <ConfirmationDialog
        open={confirmStatusOpen}
        title={
          profile.status === 'active'
            ? 'Deactivate Faculty Profile'
            : 'Activate Faculty Profile'
        }
        message={`Are you sure you want to mark "${profile.full_name}" as ${
          profile.status === 'active' ? 'Inactive' : 'Active'
        }?`}
        confirmLabel={profile.status === 'active' ? 'Deactivate' : 'Activate'}
        confirmVariant={profile.status === 'active' ? 'danger' : 'primary'}
        loading={togglingStatus}
        onConfirm={() => void handleToggleProfileStatus()}
        onCancel={() => {
          if (!togglingStatus) setConfirmStatusOpen(false)
        }}
      />

      <ConfirmationDialog
        open={Boolean(pendingDeactivateSubj)}
        title="Deactivate Subject Assignment"
        message={
          pendingDeactivateSubj
            ? `Are you sure you want to deactivate subject "${
                pendingDeactivateSubj.subject?.name ??
                `#${pendingDeactivateSubj.subject_id}`
              }" for academic year ${pendingDeactivateSubj.academic_year}?`
            : ''
        }
        confirmLabel="Deactivate Subject"
        confirmVariant="danger"
        loading={deactivatingSubject}
        onConfirm={() => void handleDeactivateSubject()}
        onCancel={() => {
          if (!deactivatingSubject) setPendingDeactivateSubj(null)
        }}
      />
    </div>
  )
}
