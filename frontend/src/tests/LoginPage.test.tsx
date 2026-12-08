import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '@/api/client'
import { App } from '@/App'
import { authService } from '@/services/authService'
import { dashboardService } from '@/services/dashboardService'
import type { AuthUser } from '@/types/auth'
import type { DashboardOverviewData } from '@/types/dashboard'

const mockSuperAdmin: AuthUser = {
  id: 1,
  reference_code: null,
  name: 'System Super Admin',
  email: 'admin@college.edu',
  mobile_number: null,
  status: 'active',
  email_verified_at: '2026-12-08T09:00:00Z',
  last_login_at: '2026-12-08T09:05:00Z',
  roles: ['Super Admin'],
  permissions: [],
}

const mockEmptyOverview: DashboardOverviewData = {
  summary: { total_users: 0, active_users: 0, inactive_users: 0 },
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
  generated_at: '2026-12-08T09:05:00Z',
}

describe('Super Admin Login & Auth Flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(dashboardService, 'getOverview').mockResolvedValue(mockEmptyOverview)
    window.history.pushState({}, '', '/login')
  })

  it('renders login page with reference layout, required fields, and without disallowed controls', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
      new ApiClientError('Unauthenticated.', 401),
    )

    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'SECURE LOGIN' }),
    ).toBeInTheDocument()
    expect(screen.getByText('One Campus.')).toBeInTheDocument()
    expect(screen.getByText('Smarter Management.')).toBeInTheDocument()
    expect(screen.getByText('Student & Admission Management')).toBeInTheDocument()
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show password' })).toBeInTheDocument()
    expect(screen.getByLabelText('Remember Me')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Forgot Password?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument()

    expect(screen.queryByText(/sign up/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/create account/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('toggles password visibility', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
      new ApiClientError('Unauthenticated.', 401),
    )

    render(<App />)

    const passwordInput = (await screen.findByLabelText(/^Password/i)) as HTMLInputElement
    expect(passwordInput.type).toBe('password')

    const toggleButton = screen.getByRole('button', { name: 'Show password' })
    fireEvent.click(toggleButton)
    expect(passwordInput.type).toBe('text')
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(passwordInput.type).toBe('password')
  })

  it('displays validation messages for empty and invalid fields', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
      new ApiClientError('Unauthenticated.', 401),
    )

    render(<App />)

    const submitBtn = await screen.findByRole('button', { name: 'Sign In' })
    fireEvent.click(submitBtn)

    expect(await screen.findByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'invalid-email' },
    })
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'Secret123!' },
    })
    fireEvent.click(submitBtn)

    expect(await screen.findByText('Please enter a valid email address.')).toBeInTheDocument()
  })

  it('shows loading state and handles invalid credentials error', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
      new ApiClientError('Unauthenticated.', 401),
    )

    let rejectLogin: ((err: unknown) => void) | undefined
    vi.spyOn(authService, 'login').mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectLogin = reject
        }),
    )

    render(<App />)

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: 'admin@college.edu' },
    })
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'WrongPass!' },
    })

    const submitBtn = screen.getByRole('button', { name: 'Sign In' })
    fireEvent.click(submitBtn)

    expect(await screen.findByRole('button', { name: 'Signing In...' })).toBeDisabled()

    rejectLogin?.(new ApiClientError('Invalid email address or password.', 401))

    expect(await screen.findByText('Invalid email address or password.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'SECURE LOGIN' })).toBeInTheDocument()
  })

  it('redirects to protected placeholder after successful login and supports logout', async () => {
    const getUserSpy = vi
      .spyOn(authService, 'getCurrentUser')
      .mockRejectedValueOnce(new ApiClientError('Unauthenticated.', 401))
      .mockResolvedValueOnce(mockSuperAdmin)

    vi.spyOn(authService, 'login').mockResolvedValue(mockSuperAdmin)
    vi.spyOn(authService, 'logout').mockResolvedValue()

    render(<App />)

    fireEvent.change(await screen.findByLabelText(/Email Address/i), {
      target: { value: 'admin@college.edu' },
    })
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'VerySecure!2026' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))

    expect(
      await screen.findByText('Welcome, System Super Admin'),
    ).toBeInTheDocument()
    expect(getUserSpy).toHaveBeenCalledTimes(2)

    fireEvent.click(screen.getByRole('button', { name: 'User profile menu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }))

    expect(
      await screen.findByRole('heading', { name: 'SECURE LOGIN' }),
    ).toBeInTheDocument()
  })

  it('redirects unauthenticated access on protected route to login', async () => {
    window.history.pushState({}, '', '/super-admin')
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
      new ApiClientError('Unauthenticated.', 401),
    )

    render(<App />)

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'SECURE LOGIN' }),
      ).toBeInTheDocument()
    })
  })

  it('persists authenticated session across refresh without using localStorage', async () => {
    window.history.pushState({}, '', '/super-admin')
    const localStorageGetSpy = vi.spyOn(Storage.prototype, 'getItem')
    const localStorageSetSpy = vi.spyOn(Storage.prototype, 'setItem')

    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)

    render(<App />)

    expect(
      await screen.findByText('Welcome, System Super Admin'),
    ).toBeInTheDocument()
    expect(localStorageGetSpy).not.toHaveBeenCalled()
    expect(localStorageSetSpy).not.toHaveBeenCalled()
  })

  it('uses UI_Readme responsive two-column layout and sharp edges', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(
      new ApiClientError('Unauthenticated.', 401),
    )

    const { container } = render(<App />)

    await screen.findByRole('heading', { name: 'SECURE LOGIN' })

    const shell = container.querySelector('.max-w-\\[1440px\\]')
    const card = container.querySelector('.max-w-\\[440px\\]')
    expect(shell).toBeInTheDocument()
    expect(card).toHaveClass('rounded-none')
  })
})
