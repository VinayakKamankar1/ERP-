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

const mockZeroOverview: DashboardOverviewData = {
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

describe('Stage 4A: Super Admin Dashboard Layout & Navigation', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(dashboardService, 'getOverview').mockResolvedValue(mockZeroOverview)
    window.history.pushState({}, '', '/super-admin')
  })

  it('renders dashboard home with welcome heading, current date, empty states, and 5 navigation categories', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)

    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Welcome, Dr. Eleanor Vance' }),
    ).toBeInTheDocument()

    // Empty state values without fake data
    expect(await screen.findByTestId('metric-total-users')).toHaveTextContent('0')
    expect(screen.getByTestId('metric-active-users')).toHaveTextContent('0')
    expect(screen.getByTestId('metric-inactive-users')).toHaveTextContent('0')
    expect(screen.getByText('No recently registered users')).toBeInTheDocument()

    // Five top-level categories evenly distributed across full nav width
    const desktopNav = screen.getByRole('navigation', {
      name: 'Primary ERP navigation',
    })
    const navList = desktopNav.querySelector('ul')
    expect(navList).toHaveClass('grid', 'grid-cols-5', 'items-stretch')

    for (const label of [
      'Administrator',
      'Academic',
      'Finance',
      'Operations',
      'System',
    ]) {
      const btn = within(desktopNav).getByRole('button', { name: label })
      expect(btn).toBeInTheDocument()
      expect(btn).toHaveClass('w-full', 'h-12', 'whitespace-nowrap')
    }

    // Active category highlighting on Administrator
    expect(
      within(desktopNav).getByRole('button', { name: 'Administrator' }),
    ).toHaveAttribute('aria-current', 'true')
  })

  it('opens category submenu, expands nested child submenu, navigates, updates active highlight and breadcrumbs', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)

    render(<App />)

    await screen.findByRole('heading', { name: 'Welcome, Dr. Eleanor Vance' })

    const desktopNav = screen.getByRole('navigation', {
      name: 'Primary ERP navigation',
    })

    // Click Academic category -> opens vertical submenu
    const academicBtn = within(desktopNav).getByRole('button', {
      name: 'Academic',
    })
    fireEvent.click(academicBtn)

    const academicMenu = within(desktopNav).getByRole('menu', {
      name: 'Academic submenu',
    })
    expect(academicMenu).toBeInTheDocument()

    // Click parent item with children -> opens nested vertical submenu
    fireEvent.click(
      within(academicMenu).getByRole('menuitem', {
        name: 'Examinations & Results',
      }),
    )

    const nestedMenu = within(desktopNav).getByRole('menu', {
      name: 'Examinations & Results nested submenu',
    })
    expect(nestedMenu).toBeInTheDocument()

    // Click leaf item -> navigates and closes submenu
    fireEvent.click(
      within(nestedMenu).getByRole('menuitem', { name: 'Exam Schedules' }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Exam Schedules' }),
    ).toBeInTheDocument()

    // Submenu collapsed after navigation
    expect(
      within(desktopNav).queryByRole('menu', { name: 'Academic submenu' }),
    ).not.toBeInTheDocument()

    // Academic is now the active category
    expect(
      within(desktopNav).getByRole('button', { name: 'Academic' }),
    ).toHaveAttribute('aria-current', 'true')

    // Breadcrumbs reflect full hierarchy
    const breadcrumbNav = screen.getByRole('navigation', {
      name: 'Breadcrumb',
    })
    expect(within(breadcrumbNav).getByText('Super Admin')).toBeInTheDocument()
    expect(within(breadcrumbNav).getByText('Academic')).toBeInTheDocument()
    expect(
      within(breadcrumbNav).getByText('Examinations & Results'),
    ).toBeInTheDocument()
    expect(within(breadcrumbNav).getByText('Exam Schedules')).toBeInTheDocument()
  })

  it('displays authenticated profile info with initials avatar, no fake notification count, and supports logout', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)
    const logoutSpy = vi.spyOn(authService, 'logout').mockResolvedValue()

    render(<App />)

    await screen.findByRole('heading', { name: 'Welcome, Dr. Eleanor Vance' })

    // Initials avatar derived from "Dr. Eleanor Vance" -> "EV"
    const profileBtn = screen.getByRole('button', { name: 'User profile menu' })
    expect(within(profileBtn).getByText('EV')).toBeInTheDocument()

    // Notification button has no fake "0" badge when no notifications exist
    const notifBtn = screen.getByRole('button', { name: 'Notifications' })
    expect(within(notifBtn).queryByText('0')).not.toBeInTheDocument()
    fireEvent.click(notifBtn)
    expect(screen.getByText('No notifications')).toBeInTheDocument()

    fireEvent.click(profileBtn)

    expect(screen.getByText('eleanor.vance@college.edu')).toBeInTheDocument()
    expect(screen.queryByText(/Profile Settings/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }))

    expect(
      await screen.findByRole('heading', { name: 'SECURE LOGIN' }),
    ).toBeInTheDocument()
    expect(logoutSpy).toHaveBeenCalledTimes(1)
  })

  it('supports keyboard navigation on desktop categories and nested submenus', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)

    render(<App />)

    await screen.findByRole('heading', { name: 'Welcome, Dr. Eleanor Vance' })

    const desktopNav = screen.getByRole('navigation', {
      name: 'Primary ERP navigation',
    })
    const academicBtn = within(desktopNav).getByRole('button', {
      name: 'Academic',
    })

    // ArrowDown opens category submenu
    fireEvent.keyDown(academicBtn, { key: 'ArrowDown' })
    const academicMenu = within(desktopNav).getByRole('menu', {
      name: 'Academic submenu',
    })
    expect(academicMenu).toBeInTheDocument()

    // ArrowRight on parent item opens nested submenu without navigating
    const examsItem = within(academicMenu).getByRole('menuitem', {
      name: 'Examinations & Results',
    })
    fireEvent.keyDown(examsItem, { key: 'ArrowRight' })
    expect(
      within(desktopNav).getByRole('menu', {
        name: 'Examinations & Results nested submenu',
      }),
    ).toBeInTheDocument()

    // Escape closes open menus
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(
      within(desktopNav).queryByRole('menu', { name: 'Academic submenu' }),
    ).not.toBeInTheDocument()
  })

  it('opens submenus and nested submenus automatically on cursor hover', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)

    render(<App />)

    await screen.findByRole('heading', { name: 'Welcome, Dr. Eleanor Vance' })

    const desktopNav = screen.getByRole('navigation', {
      name: 'Primary ERP navigation',
    })
    const financeLi = within(desktopNav)
      .getByRole('button', { name: 'Finance' })
      .closest('li') as HTMLElement

    fireEvent.mouseEnter(financeLi)

    const financeMenu = within(desktopNav).getByRole('menu', {
      name: 'Finance submenu',
    })
    expect(financeMenu).toBeInTheDocument()

    const feeMgmtLi = within(financeMenu)
      .getByRole('menuitem', { name: 'Fee Management' })
      .closest('li') as HTMLElement
    fireEvent.mouseEnter(feeMgmtLi)

    expect(
      within(desktopNav).getByRole('menu', {
        name: 'Fee Management nested submenu',
      }),
    ).toBeInTheDocument()

    // Moving cursor away closes the submenu after short delay
    fireEvent.mouseLeave(financeLi)
    await waitFor(() => {
      expect(
        within(desktopNav).queryByRole('menu', { name: 'Finance submenu' }),
      ).not.toBeInTheDocument()
    })
  })

  it('supports direct URL access when authenticated and redirects to login when unauthenticated', async () => {
    window.history.pushState({}, '', '/super-admin/finance/payments')
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValueOnce(mockSuperAdmin)

    const { unmount } = render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Payments & Receipts',
      }),
    ).toBeInTheDocument()

    const desktopNav = screen.getByRole('navigation', {
      name: 'Primary ERP navigation',
    })
    expect(
      within(desktopNav).getByRole('button', { name: 'Finance' }),
    ).toHaveAttribute('aria-current', 'true')

    unmount()

    window.history.pushState({}, '', '/super-admin/finance/payments')
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValueOnce(
      new ApiClientError('Unauthenticated.', 401),
    )

    render(<App />)

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'SECURE LOGIN' }),
      ).toBeInTheDocument()
    })
  })

  it('supports mobile accordion navigation drawer and responsive shell classes', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(mockSuperAdmin)

    const { container } = render(<App />)

    await screen.findByRole('heading', { name: 'Welcome, Dr. Eleanor Vance' })

    expect(container.querySelector('.max-w-\\[1680px\\]')).toBeInTheDocument()

    const mobileToggle = screen.getByRole('button', {
      name: 'Open navigation menu',
    })
    fireEvent.click(mobileToggle)

    const mobileNav = screen.getByRole('navigation', {
      name: 'Mobile ERP navigation',
    })
    expect(mobileNav).toBeInTheDocument()

    // Expand Operations category in mobile accordion and navigate to Payroll Processing
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'Operations' }))
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'HR & Payroll' }))
    fireEvent.click(
      within(mobileNav).getByRole('button', { name: 'Payroll Processing' }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Payroll Processing',
      }),
    ).toBeInTheDocument()

    // Mobile drawer closes after navigation
    expect(
      screen.queryByRole('navigation', { name: 'Mobile ERP navigation' }),
    ).not.toBeInTheDocument()
  })
})
