import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '@/api/client'
import { App } from '@/App'
import { authService } from '@/services/authService'
import { dashboardService } from '@/services/dashboardService'
import type { AuthUser } from '@/types/auth'
import type { DashboardOverviewData } from '@/types/dashboard'

const mockSuperAdmin: AuthUser = {
  id: 1,
  reference_code: 'ADMIN-001',
  name: 'Dr. Eleanor Vance',
  email: 'eleanor.vance@college.edu',
  mobile_number: null,
  status: 'active',
  email_verified_at: '2026-12-08T09:00:00Z',
  last_login_at: '2026-12-08T09:05:00Z',
  roles: ['Super Admin'],
  permissions: [],
}

const populatedOverview: DashboardOverviewData = {
  summary: {
    total_users: 11,
    active_users: 9,
    inactive_users: 2,
  },
  role_distribution: [
    { role: 'Principal / Director', count: 1 },
    { role: 'HOD', count: 2 },
    { role: 'Accountant', count: 1 },
    { role: 'Cashier', count: 1 },
    { role: 'Teacher / Faculty', count: 3 },
    { role: 'Exam Controller', count: 1 },
    { role: 'Student', count: 2 },
    { role: 'HR / Staff Manager', count: 0 },
  ],
  recent_users: [
    {
      id: 12,
      name: 'Riya Sharma',
      email: 'riya.sharma@college.edu',
      role: 'Student',
      roles: ['Student'],
      status: 'active',
      created_at: '2026-12-08T08:00:00Z',
    },
    {
      id: 11,
      name: 'Prof. Arjun Mehta',
      email: 'arjun.mehta@college.edu',
      role: 'Teacher / Faculty',
      roles: ['Teacher / Faculty'],
      status: 'active',
      created_at: '2026-12-07T08:00:00Z',
    },
  ],
  generated_at: '2026-12-08T09:30:00Z',
}

const zeroOverview: DashboardOverviewData = {
  summary: {
    total_users: 0,
    active_users: 0,
    inactive_users: 0,
  },
  role_distribution: [
    { role: 'Principal / Director', count: 0 },
    { role: 'HOD', count: 0 },
    { role: 'Accountant', count: 0 },
    { role: 'Cashier', count: 0 },
    { role: 'Teacher / Faculty', count: 0 },
    { role: 'Exam Controller', count: 0 },
    { role: 'Student', count: 0 },
    { role: 'HR / Staff Manager', count: 0 },
  ],
  recent_users: [],
  generated_at: '2026-12-08T09:30:00Z',
}

describe('Stage 4B: Super Admin Dashboard Overview', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    window.history.pushState({}, '', '/super-admin')
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)
  })

  it('displays loading state and then renders real API statistics, 8 college roles, and recent users', async () => {
    let resolveOverview: ((data: DashboardOverviewData) => void) | undefined
    const overviewSpy = vi
      .spyOn(dashboardService, 'getOverview')
      .mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveOverview = resolve
          }),
      )

    render(<App />)

    expect(
      await screen.findByText('Loading dashboard statistics...'),
    ).toBeInTheDocument()

    await waitFor(() => {
      expect(overviewSpy).toHaveBeenCalledTimes(1)
    })

    resolveOverview?.(populatedOverview)

    expect(
      await screen.findByTestId('metric-total-users', {}, { timeout: 3000 }),
    ).toHaveTextContent('11')
    expect(screen.getByTestId('metric-active-users')).toHaveTextContent('9')
    expect(screen.getByTestId('metric-inactive-users')).toHaveTextContent('2')

    // Eight college roles displayed in Role Distribution card (Super Admin excluded)
    const roleCard = screen.getByText('Role Distribution').closest('section')
    expect(roleCard).not.toBeNull()
    for (const entry of populatedOverview.role_distribution) {
      expect(within(roleCard as HTMLElement).getByText(entry.role)).toBeInTheDocument()
    }
    expect(within(roleCard as HTMLElement).queryByText('Super Admin')).not.toBeInTheDocument()

    // Recently registered users table rows
    expect(screen.getByText('Riya Sharma')).toBeInTheDocument()
    expect(screen.getByText('riya.sharma@college.edu')).toBeInTheDocument()
    expect(screen.getByText('Prof. Arjun Mehta')).toBeInTheDocument()
  })

  it('displays zero-value cards and empty recent-users state when no records exist', async () => {
    vi.spyOn(dashboardService, 'getOverview').mockResolvedValue(zeroOverview)

    render(<App />)

    expect(await screen.findByTestId('metric-total-users')).toHaveTextContent('0')
    expect(screen.getByTestId('metric-active-users')).toHaveTextContent('0')
    expect(screen.getByTestId('metric-inactive-users')).toHaveTextContent('0')
    expect(screen.getByText('No recently registered users')).toBeInTheDocument()
    expect(
      screen.getByText('No data available for role assignments yet.'),
    ).toBeInTheDocument()
  })

  it('displays error banner when dashboard overview API fails', async () => {
    vi.spyOn(dashboardService, 'getOverview').mockRejectedValue(
      new ApiClientError('Database connection unavailable.', 503),
    )

    render(<App />)

    expect(
      await screen.findByText('Unable to load dashboard overview'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Database connection unavailable.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })

  it('refreshes dashboard statistics when Refresh button is clicked', async () => {
    const overviewSpy = vi
      .spyOn(dashboardService, 'getOverview')
      .mockResolvedValueOnce(zeroOverview)
      .mockResolvedValueOnce(populatedOverview)

    render(<App />)

    expect(await screen.findByTestId('metric-total-users')).toHaveTextContent('0')

    const refreshBtn = screen.getByRole('button', { name: 'Refresh' })
    fireEvent.click(refreshBtn)

    await waitFor(() => {
      expect(screen.getByTestId('metric-total-users')).toHaveTextContent('11')
    })
    expect(overviewSpy).toHaveBeenCalledTimes(2)
  })

  it('maintains responsive dashboard grid layout classes', async () => {
    vi.spyOn(dashboardService, 'getOverview').mockResolvedValue(populatedOverview)

    const { container } = render(<App />)

    await screen.findByTestId('metric-total-users')

    expect(container.querySelector('.max-w-\\[1680px\\]')).toBeInTheDocument()
    expect(container.querySelector('.sm\\:grid-cols-3')).toBeInTheDocument()
    expect(container.querySelector('.lg\\:grid-cols-12')).toBeInTheDocument()
  })
})
