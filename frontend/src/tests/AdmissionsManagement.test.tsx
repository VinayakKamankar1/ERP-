import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '@/api/client'
import { App } from '@/App'
import { AuthContext } from '@/context/AuthContext'
import { AdmissionsListPage } from '@/pages/super-admin/admissions/AdmissionsListPage'
import { admissionService } from '@/services/admissionService'
import { authService } from '@/services/authService'
import type {
  AdmissionApplication,
  AdmissionListResponseData,
  AdmissionOverviewStats,
} from '@/types/admissions'
import type { AuthUser } from '@/types/auth'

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
    'admissions.view',
    'admissions.create',
    'admissions.update',
    'admissions.submit',
    'admissions.review',
    'admissions.documents.upload',
    'admissions.documents.verify',
  ],
}

const sampleStats: AdmissionOverviewStats = {
  total: 2,
  draft: 1,
  submitted: 1,
  under_review: 0,
  documents_pending: 0,
  approved: 0,
  rejected: 0,
  enrolled: 0,
}

const sampleApp1: AdmissionApplication = {
  id: 1,
  application_number: 'ADM-2026-00001',
  applicant_name: 'Aarav Kulkarni',
  date_of_birth: '2007-05-14',
  gender: 'Male',
  email: 'aarav@example.com',
  mobile_number: '+919876543210',
  address: '12 University Road',
  state: 'Maharashtra',
  city: 'Pune',
  previous_qualification: '12th Science',
  previous_institution: 'Fergusson Junior College',
  previous_score: '91.50',
  applied_academic_year: '2026-2027',
  applied_department: 'Computer Science',
  applied_course: 'B.Sc. Computer Science',
  application_date: '2026-12-08',
  status: 'Draft',
  remarks: 'Initial draft',
  created_by: 1,
  updated_by: 1,
  created_at: '2026-12-08T09:00:00Z',
  updated_at: '2026-12-08T09:00:00Z',
  documents: [
    {
      id: 10,
      admission_application_id: 1,
      document_type: '12th Marksheet',
      original_file_name: 'marksheet.pdf',
      mime_type: 'application/pdf',
      file_size: 102400,
      uploaded_at: '2026-12-08T09:05:00Z',
      uploaded_by: 1,
      verification_status: 'Pending',
      verification_remarks: null,
      verified_by: null,
      verified_at: null,
      download_url: '/api/admissions/1/documents/10/download',
    },
  ],
  status_histories: [
    {
      id: 1,
      admission_application_id: 1,
      previous_status: null,
      new_status: 'Draft',
      remarks: 'Application drafted.',
      changed_by: 1,
      changed_by_user: { id: 1, name: 'Dr. Eleanor Vance' },
      changed_at: '2026-12-08T09:00:00Z',
    },
  ],
}

const sampleApp2: AdmissionApplication = {
  ...sampleApp1,
  id: 2,
  application_number: 'ADM-2026-00002',
  applicant_name: 'Diya Nair',
  email: 'diya@example.com',
  applied_department: 'Commerce',
  applied_course: 'B.Com',
  status: 'Submitted',
}

const sampleListResponse: AdmissionListResponseData = {
  applications: [sampleApp1, sampleApp2],
  meta: {
    current_page: 1,
    last_page: 2,
    per_page: 10,
    total: 12,
    from: 1,
    to: 10,
  },
}

const emptyListResponse: AdmissionListResponseData = {
  applications: [],
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: null,
    to: null,
  },
}

describe('Stage 6B: Admissions Management Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)
    window.history.pushState({}, '', '/super-admin/administrator/admissions')
  })

  it('renders admission dashboard stats, application list, loading, empty, and error states', async () => {
    vi.spyOn(admissionService, 'getOverviewStats').mockResolvedValue(sampleStats)
    let resolveList: ((data: AdmissionListResponseData) => void) | undefined
    vi.spyOn(admissionService, 'listApplications')
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveList = resolve
          }),
      )
      .mockResolvedValueOnce(emptyListResponse)
      .mockRejectedValueOnce(new ApiClientError('Server unavailable.', 503))

    render(<App />)

    expect(
      await screen.findByText('Loading admission applications...'),
    ).toBeInTheDocument()

    resolveList?.(sampleListResponse)

    expect(
      await screen.findByTestId('adm-stat-total'),
    ).toHaveTextContent('2')
    expect(screen.getByTestId('adm-stat-draft')).toHaveTextContent('1')
    expect(screen.getByTestId('adm-stat-submitted')).toHaveTextContent('1')

    expect(await screen.findByText('ADM-2026-00001')).toBeInTheDocument()
    expect(screen.getByText('Aarav Kulkarni')).toBeInTheDocument()

    // Trigger filter resulting in empty state
    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'nobody' },
    })
    expect(
      await screen.findByText('No admission applications found'),
    ).toBeInTheDocument()

    // Trigger refresh resulting in error state
    fireEvent.click(
      screen.getByRole('button', { name: 'Refresh applications' }),
    )
    expect(await screen.findByText('Server unavailable.')).toBeInTheDocument()
  })

  it('supports search, filters, clear filters, and pagination', async () => {
    vi.spyOn(admissionService, 'getOverviewStats').mockResolvedValue(sampleStats)
    const listSpy = vi
      .spyOn(admissionService, 'listApplications')
      .mockResolvedValue(sampleListResponse)

    render(<App />)

    await screen.findByText('ADM-2026-00001')

    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'Aarav' },
    })
    fireEvent.change(screen.getByLabelText('Academic Year'), {
      target: { value: '2026-2027' },
    })
    fireEvent.change(screen.getByLabelText('Department'), {
      target: { value: 'Computer Science' },
    })
    fireEvent.change(screen.getByLabelText('Course'), {
      target: { value: 'B.Sc. Computer Science' },
    })
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'Draft' },
    })

    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith({
        search: 'Aarav',
        academic_year: '2026-2027',
        department: 'Computer Science',
        course: 'B.Sc. Computer Science',
        status: 'Draft',
        page: 1,
        per_page: 10,
      })
    })

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith({
        search: '',
        academic_year: '',
        department: '',
        course: '',
        status: '',
        page: 1,
        per_page: 10,
      })
    })

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith({
        search: '',
        academic_year: '',
        department: '',
        course: '',
        status: '',
        page: 2,
        per_page: 10,
      })
    })
  })

  it('validates new admission form, queues/removes documents, saves draft and submits application', async () => {
    window.history.pushState(
      {},
      '',
      '/super-admin/administrator/admissions/create',
    )
    const createSpy = vi
      .spyOn(admissionService, 'createApplication')
      .mockResolvedValue(sampleApp1)
    const uploadSpy = vi
      .spyOn(admissionService, 'uploadDocument')
      .mockResolvedValue(sampleApp1.documents![0])
    const submitSpy = vi
      .spyOn(admissionService, 'submitApplication')
      .mockResolvedValue({ ...sampleApp1, status: 'Submitted' })
    vi.spyOn(admissionService, 'getOverviewStats').mockResolvedValue(sampleStats)
    vi.spyOn(admissionService, 'listApplications').mockResolvedValue(
      sampleListResponse,
    )

    render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'New Application',
      }),
    ).toBeInTheDocument()

    // Empty validation check
    fireEvent.click(screen.getByRole('button', { name: 'Save as Draft' }))
    expect(
      await screen.findByText('Full name is required (min 2 characters).'),
    ).toBeInTheDocument()

    // Fill all required fields
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Aarav Kulkarni' },
    })
    fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
      target: { value: '2007-05-14' },
    })
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'aarav@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: '+919876543210' },
    })
    fireEvent.change(screen.getByLabelText(/City/i), {
      target: { value: 'Pune' },
    })
    fireEvent.change(screen.getByLabelText(/State/i), {
      target: { value: 'Maharashtra' },
    })
    fireEvent.change(screen.getByLabelText(/^Address/i), {
      target: { value: '12 University Road' },
    })
    fireEvent.change(screen.getByLabelText(/Previous Qualification/i), {
      target: { value: '12th Science' },
    })
    fireEvent.change(screen.getByLabelText(/Previous Institution/i), {
      target: { value: 'Fergusson Junior College' },
    })
    fireEvent.change(screen.getByLabelText(/Previous Percentage/i), {
      target: { value: '91.50' },
    })
    fireEvent.change(screen.getByLabelText(/Applied Academic Year/i), {
      target: { value: '2026-2027' },
    })
    fireEvent.change(screen.getByLabelText(/Department/i), {
      target: { value: 'Computer Science' },
    })
    fireEvent.change(screen.getByLabelText(/Course/i), {
      target: { value: 'B.Sc. Computer Science' },
    })

    // Queue document and verify removal works
    const fileInput = document.getElementById('adm-doc-file') as HTMLInputElement
    const pdf1 = new File(['%PDF'], 'temp.pdf', { type: 'application/pdf' })
    const pdf2 = new File(['%PDF'], 'marksheet.pdf', { type: 'application/pdf' })
    fireEvent.change(fileInput, { target: { files: [pdf1] } })
    expect(await screen.findByText('temp.pdf')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Remove temp.pdf' }))
    expect(screen.queryByText('temp.pdf')).not.toBeInTheDocument()

    fireEvent.change(fileInput, { target: { files: [pdf2] } })
    expect(await screen.findByText('marksheet.pdf')).toBeInTheDocument()

    // Submit application
    fireEvent.click(screen.getByRole('button', { name: 'Submit Application' }))

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1)
      expect(uploadSpy).toHaveBeenCalledWith(1, '12th Marksheet', pdf2)
      expect(submitSpy).toHaveBeenCalledWith(1)
    })

    expect(
      await screen.findByText('Application ADM-2026-00001 submitted successfully.'),
    ).toBeInTheDocument()
  })

  it('renders application details, verifies documents, and transitions status via confirmation dialog', async () => {
    window.history.pushState({}, '', '/super-admin/administrator/admissions/2')
    const submittedApp: AdmissionApplication = {
      ...sampleApp2,
      documents: sampleApp1.documents,
      status_histories: sampleApp1.status_histories,
    }
    const approvedApp: AdmissionApplication = {
      ...submittedApp,
      status: 'Approved',
    }

    vi.spyOn(admissionService, 'getApplication')
      .mockResolvedValueOnce(submittedApp)
      .mockResolvedValueOnce(submittedApp)
    const verifySpy = vi
      .spyOn(admissionService, 'verifyDocument')
      .mockResolvedValue({
        ...sampleApp1.documents![0],
        verification_status: 'Verified',
      })
    const statusSpy = vi
      .spyOn(admissionService, 'changeStatus')
      .mockResolvedValue(approvedApp)

    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Diya Nair' }),
    ).toBeInTheDocument()
    expect(screen.getByText('marksheet.pdf')).toBeInTheDocument()
    expect(screen.getByText('Application drafted.')).toBeInTheDocument()

    // Verify document
    fireEvent.click(screen.getByRole('button', { name: 'Verify' }))
    await waitFor(() => {
      expect(verifySpy).toHaveBeenCalledWith(2, 10, 'Verified', null)
    })

    // Transition status to Approved via confirmation dialog
    fireEvent.change(screen.getByLabelText('Review Remarks'), {
      target: { value: 'All documents verified' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Mark as Approved' }))

    const dialog = await screen.findByRole('dialog')
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Confirm Approved' }),
    )

    await waitFor(() => {
      expect(statusSpy).toHaveBeenCalledWith(
        2,
        'Approved',
        'All documents verified',
      )
    })

    expect(
      await screen.findByText('Application status updated to Approved.'),
    ).toBeInTheDocument()
  })

  it('respects permission-based visibility for Principal / Director (review-only, no create/edit)', async () => {
    const principalUser: AuthUser = {
      ...mockSuperAdmin,
      id: 2,
      name: 'Principal Director',
      roles: ['Principal / Director'],
      permissions: [
        'admissions.view',
        'admissions.review',
        'admissions.documents.verify',
      ],
    }

    vi.spyOn(admissionService, 'getOverviewStats').mockResolvedValue(sampleStats)
    vi.spyOn(admissionService, 'listApplications').mockResolvedValue(
      sampleListResponse,
    )

    render(
      <AuthContext.Provider
        value={{
          user: principalUser,
          isAuthenticated: true,
          isSuperAdmin: false,
          initializing: false,
          login: vi.fn(),
          logout: vi.fn(),
          refreshUser: vi.fn(),
        }}
      >
        <MemoryRouter>
          <AdmissionsListPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(await screen.findByText('ADM-2026-00001')).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'New Application' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Edit ADM-2026-00001' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Review ADM-2026-00001' }),
    ).toBeInTheDocument()
  })

  it('supports Edit Application page, document size/type validation, document reject, and Enrolled transition', async () => {
    window.history.pushState(
      {},
      '',
      '/super-admin/administrator/admissions/1/edit',
    )
    vi.spyOn(admissionService, 'getApplication').mockResolvedValue(sampleApp1)
    const updateSpy = vi
      .spyOn(admissionService, 'updateApplication')
      .mockResolvedValue({ ...sampleApp1, city: 'Nagpur' })
    vi.spyOn(admissionService, 'getOverviewStats').mockResolvedValue(sampleStats)
    vi.spyOn(admissionService, 'listApplications').mockResolvedValue(
      sampleListResponse,
    )

    const { unmount } = render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Edit Application',
      }),
    ).toBeInTheDocument()

    // Existing uploaded document displayed
    expect(await screen.findByText('marksheet.pdf')).toBeInTheDocument()

    // Reject unsupported file type & oversized file in form
    const fileInput = document.getElementById('adm-doc-file') as HTMLInputElement
    const badFile = new File(['MZ'], 'malware.exe', {
      type: 'application/x-msdownload',
    })
    fireEvent.change(fileInput, { target: { files: [badFile] } })
    expect(
      await screen.findByText('Only PDF, JPG, and PNG files are allowed.'),
    ).toBeInTheDocument()

    const hugeFile = new File(['x'], 'huge.pdf', { type: 'application/pdf' })
    Object.defineProperty(hugeFile, 'size', { value: 6 * 1024 * 1024 })
    fireEvent.change(fileInput, { target: { files: [hugeFile] } })
    expect(
      await screen.findByText('Document file size must not exceed 5 MB.'),
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/City/i), {
      target: { value: 'Nagpur' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ city: 'Nagpur' }),
      )
    })

    expect(
      await screen.findByText('Application ADM-2026-00001 updated successfully.'),
    ).toBeInTheDocument()

    unmount()

    // Test document rejection + Approved -> Enrolled on details page
    window.history.pushState({}, '', '/super-admin/administrator/admissions/2')
    const approvedApp: AdmissionApplication = {
      ...sampleApp2,
      status: 'Approved',
      documents: sampleApp1.documents,
      status_histories: sampleApp1.status_histories,
    }
    const enrolledApp: AdmissionApplication = {
      ...approvedApp,
      status: 'Enrolled',
    }

    vi.spyOn(admissionService, 'getApplication')
      .mockResolvedValueOnce(approvedApp)
      .mockResolvedValueOnce(approvedApp)
    const verifySpy = vi
      .spyOn(admissionService, 'verifyDocument')
      .mockResolvedValue({
        ...sampleApp1.documents![0],
        verification_status: 'Rejected',
      })
    const statusSpy = vi
      .spyOn(admissionService, 'changeStatus')
      .mockResolvedValue(enrolledApp)

    const { container } = render(<App />)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Diya Nair' }),
    ).toBeInTheDocument()

    fireEvent.change(
      screen.getByLabelText('Verification remarks for marksheet.pdf'),
      { target: { value: 'Blurry scan' } },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }))

    await waitFor(() => {
      expect(verifySpy).toHaveBeenCalledWith(2, 10, 'Rejected', 'Blurry scan')
    })

    fireEvent.click(screen.getByRole('button', { name: 'Mark as Enrolled' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Confirm Enrolled' }),
    )

    await waitFor(() => {
      expect(statusSpy).toHaveBeenCalledWith(2, 'Enrolled', null)
    })

    expect(
      await screen.findByText('Application status updated to Enrolled.'),
    ).toBeInTheDocument()
    expect(container.querySelector('.max-w-\\[1680px\\]')).toBeInTheDocument()
  })
})
