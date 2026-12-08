import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '@/api/client'
import { App } from '@/App'
import { authService } from '@/services/authService'
import { userManagementService } from '@/services/userManagementService'
import type { AuthUser } from '@/types/auth'
import {
  COLLEGE_ROLES,
  type ManagedUser,
  type UserListResponseData,
} from '@/types/userManagement'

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
  permissions: [],
}

const sampleCollegeUsers: ManagedUser[] = [
  {
    id: 2,
    reference_code: 'FAC-0010',
    name: 'Prof. Arjun Mehta',
    email: 'arjun.mehta@college.edu',
    mobile_number: '+919876543210',
    role: 'Teacher / Faculty',
    roles: ['Teacher / Faculty'],
    status: 'active',
    email_verified_at: '2026-12-08T09:10:00Z',
    last_login_at: null,
    created_at: '2026-12-08T09:10:00Z',
    updated_at: '2026-12-08T09:10:00Z',
  },
  {
    id: 3,
    reference_code: 'STU-0025',
    name: 'Riya Sharma',
    email: 'riya.sharma@college.edu',
    mobile_number: '+919876543211',
    role: 'Student',
    roles: ['Student'],
    status: 'inactive',
    email_verified_at: '2026-12-08T09:12:00Z',
    last_login_at: null,
    created_at: '2026-12-08T09:12:00Z',
    updated_at: '2026-12-08T09:12:00Z',
  },
]

const sampleListResponse: UserListResponseData = {
  users: sampleCollegeUsers,
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 2,
    from: 1,
    to: 2,
  },
}

const emptyListResponse: UserListResponseData = {
  users: [],
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: null,
    to: null,
  },
}

describe('Stage 5A: Administrator User Management (8 College Roles)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)
    window.history.pushState({}, '', '/super-admin/administrator/users')
  })

  it('renders user directory excluding Super Admin from table and role filter', async () => {
    let resolveList: ((data: UserListResponseData) => void) | undefined
    vi.spyOn(userManagementService, 'listUsers')
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveList = resolve
          }),
      )
      .mockResolvedValueOnce(emptyListResponse)

    render(<App />)

    expect(
      await screen.findByText('Loading user directory...'),
    ).toBeInTheDocument()

    resolveList?.(sampleListResponse)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'User Management' }),
    ).toBeInTheDocument()

    const breadcrumbNav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(breadcrumbNav).getByText('Dashboard')).toBeInTheDocument()
    expect(within(breadcrumbNav).getByText('Administrator')).toBeInTheDocument()
    expect(within(breadcrumbNav).getByText('User Management')).toBeInTheDocument()

    // College users rendered, Super Admin absent from table
    expect(screen.getByText('Prof. Arjun Mehta')).toBeInTheDocument()
    expect(screen.getByText('Riya Sharma')).toBeInTheDocument()
    expect(screen.queryByText('ADM-0001')).not.toBeInTheDocument()

    // Role filter contains only the 8 college roles
    const roleFilter = screen.getByLabelText('Role')
    const filterOptions = within(roleFilter)
      .getAllByRole('option')
      .map((opt) => opt.textContent)
    expect(filterOptions).toEqual(['All Roles', ...COLLEGE_ROLES])
    expect(filterOptions).not.toContain('Super Admin')

    // Trigger filter to receive empty list
    fireEvent.change(screen.getByLabelText('Search Users'), {
      target: { value: 'nonexistent-user' },
    })

    expect(await screen.findByText('No users found')).toBeInTheDocument()
  })

  it('supports search, role filter, status filter, and clear filters', async () => {
    const listSpy = vi
      .spyOn(userManagementService, 'listUsers')
      .mockResolvedValue(sampleListResponse)

    render(<App />)

    await screen.findByText('Prof. Arjun Mehta')

    fireEvent.change(screen.getByLabelText('Search Users'), {
      target: { value: 'Arjun' },
    })
    fireEvent.change(screen.getByLabelText('Role'), {
      target: { value: 'Teacher / Faculty' },
    })
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'active' },
    })

    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith({
        search: 'Arjun',
        role: 'Teacher / Faculty',
        status: 'active',
        page: 1,
        per_page: 10,
      })
    })

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith({
        search: '',
        role: '',
        status: '',
        page: 1,
        per_page: 10,
      })
    })
  })

  it('validates Add User form, exposes only the 8 college roles, and creates a new user', async () => {
    window.history.pushState({}, '', '/super-admin/administrator/users/create')
    const createSpy = vi
      .spyOn(userManagementService, 'createUser')
      .mockResolvedValue(sampleCollegeUsers[0])
    vi.spyOn(userManagementService, 'listUsers').mockResolvedValue(
      sampleListResponse,
    )

    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Add New User' }),
    ).toBeInTheDocument()

    const roleSelect = screen.getByLabelText(/Assigned Role/i)
    const roleOptions = within(roleSelect)
      .getAllByRole('option')
      .map((opt) => opt.textContent)
    expect(roleOptions).toEqual([...COLLEGE_ROLES])
    expect(roleOptions).not.toContain('Super Admin')

    // Submit empty form to check validation
    fireEvent.click(screen.getByRole('button', { name: 'Create User' }))

    expect(
      await screen.findByText('Full name must be at least 2 characters.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()

    // Fill valid fields
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Prof. Arjun Mehta' },
    })
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'arjun.mehta@college.edu' },
    })
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: '+919876543210' },
    })
    fireEvent.change(screen.getByLabelText(/Identification Reference/i), {
      target: { value: 'FAC-0010' },
    })
    fireEvent.change(roleSelect, {
      target: { value: 'Teacher / Faculty' },
    })
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'StrongPass!2026' },
    })
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'StrongPass!2026' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create User' }))

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        name: 'Prof. Arjun Mehta',
        email: 'arjun.mehta@college.edu',
        mobile_number: '+919876543210',
        reference_code: 'FAC-0010',
        role: 'Teacher / Faculty',
        status: 'active',
        password: 'StrongPass!2026',
        password_confirmation: 'StrongPass!2026',
      })
    })

    expect(
      await screen.findByText('User "Prof. Arjun Mehta" created successfully.'),
    ).toBeInTheDocument()
  })

  it('edits college user without Super Admin role option or prefilled password', async () => {
    window.history.pushState({}, '', '/super-admin/administrator/users/2/edit')
    vi.spyOn(userManagementService, 'getUser').mockResolvedValue(
      sampleCollegeUsers[0],
    )
    const updateSpy = vi
      .spyOn(userManagementService, 'updateUser')
      .mockResolvedValue({
        ...sampleCollegeUsers[0],
        name: 'Dr. Arjun Mehta',
        role: 'HOD',
        roles: ['HOD'],
      })
    vi.spyOn(userManagementService, 'listUsers').mockResolvedValue(
      sampleListResponse,
    )

    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Edit User' }),
    ).toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { name: 'Reset User Password' }),
    ).toBeInTheDocument()

    const editRoleSelect = screen.getByLabelText(/Assigned Role/i)
    const editRoleOptions = within(editRoleSelect)
      .getAllByRole('option')
      .map((opt) => opt.textContent)
    expect(editRoleOptions).toEqual([...COLLEGE_ROLES])
    expect(editRoleOptions).not.toContain('Super Admin')

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Dr. Arjun Mehta' },
    })
    fireEvent.change(editRoleSelect, {
      target: { value: 'HOD' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith('2', {
        name: 'Dr. Arjun Mehta',
        email: 'arjun.mehta@college.edu',
        mobile_number: '+919876543210',
        reference_code: 'FAC-0010',
        role: 'HOD',
        status: 'active',
      })
    })

    expect(
      await screen.findByText('User "Dr. Arjun Mehta" updated successfully.'),
    ).toBeInTheDocument()
  })

  it('renders User Details page and handles activate/deactivate confirmation dialog', async () => {
    window.history.pushState({}, '', '/super-admin/administrator/users/2')
    vi.spyOn(userManagementService, 'getUser').mockResolvedValue(
      sampleCollegeUsers[0],
    )
    const statusSpy = vi
      .spyOn(userManagementService, 'updateUserStatus')
      .mockResolvedValue({
        ...sampleCollegeUsers[0],
        status: 'inactive',
      })

    render(<App />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'User Details' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Prof. Arjun Mehta',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Never logged in')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate Account' }))

    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByText(
        /Are you sure you want to deactivate Prof\. Arjun Mehta/i,
      ),
    ).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }))

    await waitFor(() => {
      expect(statusSpy).toHaveBeenCalledWith(2, 'inactive')
    })

    expect(
      await screen.findByText('Prof. Arjun Mehta has been deactivated.'),
    ).toBeInTheDocument()
  })

  it('uses responsive container and scrollable table wrapper', async () => {
    vi.spyOn(userManagementService, 'listUsers').mockResolvedValue(
      sampleListResponse,
    )

    const { container } = render(<App />)

    await screen.findByText('Prof. Arjun Mehta')

    expect(container.querySelector('.max-w-\\[1680px\\]')).toBeInTheDocument()
    expect(container.querySelector('.overflow-x-auto')).toBeInTheDocument()
  })

  it('supports pagination controls and displays API error state when directory fails to load', async () => {
    const paginatedPage1: UserListResponseData = {
      users: [sampleCollegeUsers[0]],
      meta: {
        current_page: 1,
        last_page: 2,
        per_page: 10,
        total: 12,
        from: 1,
        to: 10,
      },
    }
    const paginatedPage2: UserListResponseData = {
      users: [sampleCollegeUsers[1]],
      meta: {
        current_page: 2,
        last_page: 2,
        per_page: 10,
        total: 12,
        from: 11,
        to: 12,
      },
    }

    const listSpy = vi
      .spyOn(userManagementService, 'listUsers')
      .mockResolvedValueOnce(paginatedPage1)
      .mockResolvedValueOnce(paginatedPage2)
      .mockRejectedValueOnce(
        new ApiClientError('Failed to fetch users from PostgreSQL.', 500),
      )

    render(<App />)

    await screen.findByText('Prof. Arjun Mehta')
    expect(screen.getByText('Showing 1 to 10 of 12 users')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledWith({
        search: '',
        role: '',
        status: '',
        page: 2,
        per_page: 10,
      })
    })
    expect(await screen.findByText('Riya Sharma')).toBeInTheDocument()

    // Trigger refresh error state
    fireEvent.click(
      screen.getByRole('button', { name: 'Refresh user directory' }),
    )

    expect(
      await screen.findByText('Failed to fetch users from PostgreSQL.'),
    ).toBeInTheDocument()
  })

  it('displays server validation error when editing user with duplicate email', async () => {
    window.history.pushState({}, '', '/super-admin/administrator/users/2/edit')
    vi.spyOn(userManagementService, 'getUser').mockResolvedValue(
      sampleCollegeUsers[0],
    )
    vi.spyOn(userManagementService, 'updateUser').mockRejectedValue(
      new ApiClientError('Validation failed.', 422, {
        email: ['A user with this email address already exists.'],
      }),
    )

    render(<App />)

    await screen.findByRole('heading', { name: 'Reset User Password' })

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'riya.sharma@college.edu' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(
      await screen.findByText('A user with this email address already exists.'),
    ).toBeInTheDocument()
  })
})
