import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '@/api/client'
import { AuthContext } from '@/context/AuthContext'
import { FacultyCreatePage } from '@/pages/super-admin/faculty/FacultyCreatePage'
import { FacultyDetailsPage } from '@/pages/super-admin/faculty/FacultyDetailsPage'
import { FacultyDirectoryPage } from '@/pages/super-admin/faculty/FacultyDirectoryPage'
import { FacultyEditPage } from '@/pages/super-admin/faculty/FacultyEditPage'
import { facultyService } from '@/services/facultyService'
import type { AuthUser } from '@/types/auth'
import type {
  FacultyAttendanceListResponseData,
  FacultyFormOptions,
  FacultyListResponseData,
  FacultyOverviewStats,
  FacultyProfile,
} from '@/types/faculty'

const mockSuperAdmin: AuthUser = {
  id: 1,
  reference_code: 'ADM-0001',
  name: 'Dr. Eleanor Vance',
  email: 'eleanor.vance@college.edu',
  mobile_number: '+919999000001',
  status: 'active',
  email_verified_at: '2026-12-08T09:00:00Z',
  last_login_at: '2026-12-08T09:05:00Z',
  roles: ['Super Admin'],
  permissions: [
    'faculty.view',
    'faculty.create',
    'faculty.update',
    'faculty.status',
    'faculty.departments.assign',
    'faculty.subjects.assign',
    'faculty.attendance.view',
    'faculty.attendance.record',
  ],
}

const mockHodUser: AuthUser = {
  ...mockSuperAdmin,
  id: 5,
  reference_code: 'HOD-0001',
  name: 'Prof. CS HOD',
  email: 'hod.cs@college.edu',
  roles: ['HOD'],
  permissions: ['faculty.view', 'faculty.attendance.view'],
}

const sampleStats: FacultyOverviewStats = {
  total: 3,
  active: 2,
  inactive: 1,
  permanent: 2,
  contract: 1,
  visiting: 0,
  department_counts: [
    {
      department_id: 10,
      department_code: 'CS',
      department_name: 'Computer Science',
      count: 2,
    },
    {
      department_id: 11,
      department_code: 'MATH',
      department_name: 'Mathematics',
      count: 1,
    },
  ],
}

const sampleOptions: FacultyFormOptions = {
  eligible_users: [
    {
      id: 21,
      name: 'Dr. Kavita Sharma',
      email: 'kavita.sharma@college.edu',
      reference_code: 'TCH-0021',
    },
  ],
  departments: [
    { id: 10, code: 'CS', name: 'Computer Science' },
    { id: 11, code: 'MATH', name: 'Mathematics' },
  ],
  subjects: [
    { id: 101, department_id: 10, code: 'CS301', name: 'Operating Systems' },
    { id: 102, department_id: 11, code: 'MA201', name: 'Linear Algebra' },
  ],
  faculty_list: [
    { id: 1, faculty_code: 'FAC-2026-00001', full_name: 'Dr. Rajesh Verma' },
  ],
}

const sampleProfile: FacultyProfile = {
  id: 1,
  faculty_code: 'FAC-2026-00001',
  user_id: 20,
  employee_code: 'EMP-1001',
  full_name: 'Dr. Rajesh Verma',
  email: 'rajesh.verma@college.edu',
  account_status: 'active',
  date_of_birth: '1982-04-12',
  gender: 'Male',
  mobile_number: '+919876543210',
  address: '44 Academic Enclave, Pune',
  qualification: 'Ph.D. Computer Science',
  specialization: 'Distributed Systems',
  experience_years: '12.0',
  date_of_joining: '2018-07-01',
  employment_type: 'Permanent',
  designation: 'Associate Professor',
  status: 'active',
  emergency_contact: '+919876500000',
  has_profile_photo: false,
  department_assignments: [
    {
      id: 1,
      faculty_id: 1,
      department_id: 10,
      department: { id: 10, code: 'CS', name: 'Computer Science' },
      is_primary: true,
      designation: 'Associate Professor',
      assigned_from: '2026-12-08',
      assigned_to: null,
      is_active: true,
      assigned_by: 1,
    },
  ],
  subject_assignments: [
    {
      id: 5,
      faculty_id: 1,
      subject_id: 101,
      subject: { id: 101, code: 'CS301', name: 'Operating Systems' },
      department_id: 10,
      department: { id: 10, code: 'CS', name: 'Computer Science' },
      academic_year: '2025-2026',
      assigned_from: '2026-12-08',
      assigned_to: null,
      is_active: true,
      assigned_by: 1,
    },
  ],
  created_at: '2026-12-08T09:00:00Z',
  updated_at: '2026-12-08T09:00:00Z',
}

const sampleListResponse: FacultyListResponseData = {
  faculty: [sampleProfile],
  meta: {
    current_page: 1,
    last_page: 2,
    per_page: 10,
    total: 12,
    from: 1,
    to: 10,
  },
}

const sampleAttendanceResponse: FacultyAttendanceListResponseData = {
  attendance: [
    {
      id: 7,
      faculty_id: 1,
      faculty_code: 'FAC-2026-00001',
      faculty_name: 'Dr. Rajesh Verma',
      attendance_date: '2026-12-08',
      status: 'Present',
      check_in_time: '09:00',
      check_out_time: '17:00',
      remarks: 'Regular lectures',
      recorded_by: 1,
      created_at: '2026-12-08T09:00:00Z',
    },
  ],
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 1,
    from: 1,
    to: 1,
  },
}

function renderWithAuth(
  ui: React.ReactElement,
  user: AuthUser = mockSuperAdmin,
  initialEntries: string[] = ['/super-admin/operations/faculty'],
) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: true,
        isSuperAdmin: user.roles.includes('Super Admin'),
        initializing: false,
        login: vi.fn(),
        logout: vi.fn(),
        refreshUser: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Faculty Management UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(facultyService, 'getOverviewStats').mockResolvedValue(sampleStats)
    vi.spyOn(facultyService, 'getOptions').mockResolvedValue(sampleOptions)
    vi.spyOn(facultyService, 'listFaculty').mockResolvedValue(sampleListResponse)
    vi.spyOn(facultyService, 'getFaculty').mockResolvedValue(sampleProfile)
    vi.spyOn(facultyService, 'listAllAttendance').mockResolvedValue(
      sampleAttendanceResponse,
    )
    vi.spyOn(facultyService, 'listFacultyAttendance').mockResolvedValue(
      sampleAttendanceResponse,
    )
  })

  it('renders overview statistics, department counts, and faculty directory table', async () => {
    renderWithAuth(<FacultyDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByTestId('fac-stat-total')).toHaveTextContent('3')
    })

    expect(screen.getByTestId('fac-stat-active')).toHaveTextContent('2')
    expect(screen.getByTestId('fac-stat-inactive')).toHaveTextContent('1')
    expect(screen.getByTestId('fac-stat-permanent')).toHaveTextContent('2')
    expect(screen.getByTestId('fac-stat-contract')).toHaveTextContent('1')
    expect(screen.getByTestId('fac-stat-visiting')).toHaveTextContent('0')

    expect(screen.getByText('FAC-2026-00001')).toBeInTheDocument()
    expect(screen.getByText('EMP-1001')).toBeInTheDocument()
    expect(screen.getByText('Dr. Rajesh Verma')).toBeInTheDocument()
    expect(screen.getByText('Associate Professor')).toBeInTheDocument()
    expect(screen.getByText('Ph.D. Computer Science')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /add faculty profile/i }),
    ).toBeInTheDocument()
  })

  it('filters by search, department, designation, employment type, and status, and handles pagination', async () => {
    const listSpy = vi.spyOn(facultyService, 'listFaculty')
    renderWithAuth(<FacultyDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Dr. Rajesh Verma')).toBeInTheDocument()
    })

    fireEvent.change(
      screen.getByPlaceholderText(/name, emp code, or email/i),
      { target: { value: 'Verma' } },
    )
    fireEvent.change(screen.getByLabelText('Department'), {
      target: { value: '10' },
    })
    fireEvent.change(screen.getByLabelText('Designation'), {
      target: { value: 'Professor' },
    })
    fireEvent.change(screen.getByLabelText('Employment Type'), {
      target: { value: 'Permanent' },
    })
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'active' },
    })

    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({
          search: 'Verma',
          department_id: '10',
          designation: 'Professor',
          employment_type: 'Permanent',
          status: 'active',
          page: 1,
        }),
      )
    })

    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2 }),
      )
    })
  })

  it('shows empty and error states with retry in the directory', async () => {
    vi.spyOn(facultyService, 'listFaculty')
      .mockRejectedValueOnce(new ApiClientError('Directory load failed', 500))
      .mockResolvedValueOnce({
        faculty: [],
        meta: {
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: 0,
          from: null,
          to: null,
        },
      })

    renderWithAuth(<FacultyDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Directory load failed',
      )
    })

    fireEvent.click(screen.getByRole('button', { name: /retry/i }))

    await waitFor(() => {
      expect(
        screen.getByText(/no faculty records found/i),
      ).toBeInTheDocument()
    })
  })

  it('confirms status toggle and refreshes faculty list', async () => {
    const statusSpy = vi
      .spyOn(facultyService, 'updateStatus')
      .mockResolvedValue({ ...sampleProfile, status: 'inactive' })

    renderWithAuth(<FacultyDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Dr. Rajesh Verma')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate' }))

    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }))

    await waitFor(() => {
      expect(statusSpy).toHaveBeenCalledWith(1, 'inactive')
    })
  })

  it('switches to Faculty Attendance tab and filters cross-faculty attendance', async () => {
    const attSpy = vi.spyOn(facultyService, 'listAllAttendance')
    renderWithAuth(<FacultyDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Dr. Rajesh Verma')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('tab', { name: /faculty attendance/i }))

    await waitFor(() => {
      expect(screen.getByText('Regular lectures')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText('Faculty'), {
      target: { value: '1' },
    })

    await waitFor(() => {
      expect(attSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ faculty_id: '1' }),
      )
    })
  })

  it('validates and submits FacultyCreatePage with existing user and primary department', async () => {
    const createSpy = vi
      .spyOn(facultyService, 'createFaculty')
      .mockResolvedValue({
        ...sampleProfile,
        id: 2,
        faculty_code: 'FAC-2026-00002',
        full_name: 'Dr. Kavita Sharma',
      })
    const assignDeptSpy = vi
      .spyOn(facultyService, 'assignDepartment')
      .mockResolvedValue(sampleProfile.department_assignments![0])

    renderWithAuth(
      <Routes>
        <Route
          path="/super-admin/operations/faculty/create"
          element={<FacultyCreatePage />}
        />
        <Route
          path="/super-admin/operations/faculty"
          element={<div>Directory Destination</div>}
        />
      </Routes>,
      mockSuperAdmin,
      ['/super-admin/operations/faculty/create'],
    )

    await waitFor(() => {
      expect(
        screen.getByLabelText(/teacher \/ faculty user account/i),
      ).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /create faculty/i }))
    await waitFor(() => {
      expect(
        screen.getByText(/employee code is required/i),
      ).toBeInTheDocument()
    })

    fireEvent.change(
      screen.getByLabelText(/teacher \/ faculty user account/i),
      { target: { value: '21' } },
    )
    fireEvent.change(screen.getByLabelText(/employee code/i), {
      target: { value: 'EMP-2026' },
    })
    fireEvent.change(screen.getByLabelText(/date of birth/i), {
      target: { value: '1985-05-10' },
    })
    fireEvent.change(screen.getByLabelText(/emergency contact/i), {
      target: { value: '+919800000001' },
    })
    fireEvent.change(screen.getByLabelText(/^address/i), {
      target: { value: '10 College Road' },
    })
    fireEvent.change(screen.getByLabelText(/^qualification/i), {
      target: { value: 'Ph.D.' },
    })
    fireEvent.change(screen.getByLabelText(/^specialization/i), {
      target: { value: 'AI & ML' },
    })
    fireEvent.change(screen.getByLabelText(/experience \(years\)/i), {
      target: { value: '8' },
    })
    fireEvent.change(screen.getByLabelText(/date of joining/i), {
      target: { value: '2020-08-01' },
    })
    fireEvent.change(screen.getByLabelText(/^designation/i), {
      target: { value: 'Assistant Professor' },
    })
    fireEvent.change(screen.getByLabelText(/primary department/i), {
      target: { value: '10' },
    })

    fireEvent.click(screen.getByRole('button', { name: /create faculty/i }))

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1)
    })
    expect(assignDeptSpy).toHaveBeenCalledWith(2, {
      department_id: 10,
      is_primary: true,
      designation: 'Assistant Professor',
    })
  })

  it('loads and submits FacultyEditPage without changing linked user auth', async () => {
    const updateSpy = vi
      .spyOn(facultyService, 'updateFaculty')
      .mockResolvedValue({ ...sampleProfile, designation: 'Professor' })

    renderWithAuth(
      <Routes>
        <Route
          path="/super-admin/operations/faculty/:id/edit"
          element={<FacultyEditPage />}
        />
        <Route
          path="/super-admin/operations/faculty/:id"
          element={<div>Details Destination</div>}
        />
      </Routes>,
      mockSuperAdmin,
      ['/super-admin/operations/faculty/1/edit'],
    )

    await waitFor(() => {
      expect(screen.getByDisplayValue('EMP-1001')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/^designation/i), {
      target: { value: 'Professor' },
    })
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ designation: 'Professor' }),
        null,
      )
    })
  })

  it('manages department assignments, subject assignments, subject deactivation, and attendance recording on Details page', async () => {
    const assignDeptSpy = vi
      .spyOn(facultyService, 'assignDepartment')
      .mockResolvedValue(sampleProfile.department_assignments![0])
    const assignSubjSpy = vi
      .spyOn(facultyService, 'assignSubject')
      .mockResolvedValue(sampleProfile.subject_assignments![0])
    const deactivateSubjSpy = vi
      .spyOn(facultyService, 'deactivateSubject')
      .mockResolvedValue({
        ...sampleProfile.subject_assignments![0],
        is_active: false,
      })
    const recordAttSpy = vi
      .spyOn(facultyService, 'recordAttendance')
      .mockResolvedValue(sampleAttendanceResponse.attendance[0])

    renderWithAuth(
      <Routes>
        <Route
          path="/super-admin/operations/faculty/:id"
          element={<FacultyDetailsPage />}
        />
      </Routes>,
      mockSuperAdmin,
      ['/super-admin/operations/faculty/1'],
    )

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Dr. Rajesh Verma' }),
      ).toBeInTheDocument()
    })

    expect(screen.getByText('Distributed Systems')).toBeInTheDocument()
    expect(screen.getByText('Operating Systems')).toBeInTheDocument()

    // Assign Department
    fireEvent.change(screen.getByLabelText('Department', { selector: '#assign-dept-select' }), {
      target: { value: '11' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Assign Department' }))
    await waitFor(() => {
      expect(assignDeptSpy).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ department_id: 11 }),
      )
    })

    // Assign Subject
    fireEvent.change(screen.getByLabelText('Department', { selector: '#assign-subj-dept' }), {
      target: { value: '10' },
    })
    fireEvent.change(screen.getByLabelText('Subject', { selector: '#assign-subj-select' }), {
      target: { value: '101' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Assign Subject' }))
    await waitFor(() => {
      expect(assignSubjSpy).toHaveBeenCalledWith(1, {
        department_id: 10,
        subject_id: 101,
        academic_year: '2025-2026',
      })
    })

    // Deactivate Subject
    const subjectRow = screen.getByText('Operating Systems').closest('tr')!
    fireEvent.click(within(subjectRow).getByRole('button', { name: 'Deactivate' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Deactivate Subject' }),
    )
    await waitFor(() => {
      expect(deactivateSubjSpy).toHaveBeenCalledWith(1, 5)
    })

    // Record Attendance
    fireEvent.click(screen.getByRole('button', { name: 'Save Attendance' }))
    await waitFor(() => {
      expect(recordAttSpy).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ status: 'Present' }),
      )
    })
  })

  it('hides mutation actions for HOD users with read-only faculty permissions', async () => {
    renderWithAuth(<FacultyDirectoryPage />, mockHodUser)

    await waitFor(() => {
      expect(screen.getByText('Dr. Rajesh Verma')).toBeInTheDocument()
    })

    expect(
      screen.queryByRole('link', { name: /add faculty profile/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /deactivate dr\. rajesh verma/i }),
    ).not.toBeInTheDocument()

    renderWithAuth(
      <Routes>
        <Route
          path="/super-admin/operations/faculty/:id"
          element={<FacultyDetailsPage />}
        />
      </Routes>,
      mockHodUser,
      ['/super-admin/operations/faculty/1'],
    )

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Assign Department' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Assign Subject' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Save Attendance' }),
      ).not.toBeInTheDocument()
    })
  })
})
