import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AppProvider } from '@/context/AppContext'
import { SystemCheckPage } from '@/pages/SystemCheckPage'
import { healthService } from '@/services/healthService'

describe('Stage 1 SystemCheckPage', () => {
  it('renders College ERP framework verification and backend status', async () => {
    vi.spyOn(healthService, 'getHealthStatus').mockResolvedValue({
      success: true,
      message: 'System is operational.',
      data: {
        status: 'ok',
        application: 'College ERP',
        environment: 'local',
        laravel_version: '13.45.0',
        php_version: '8.3.33',
        database: {
          connected: true,
          driver: 'pgsql',
          database: 'smart_college_erp',
        },
        timestamp: '2026-12-08T00:00:00Z',
      },
    })

    render(
      <AppProvider>
        <MemoryRouter>
          <SystemCheckPage />
        </MemoryRouter>
      </AppProvider>,
    )

    expect(screen.getByText('COLLEGE ERP')).toBeInTheDocument()
    expect(await screen.findByText('Operational')).toBeInTheDocument()
    expect(screen.getByText('smart_college_erp')).toBeInTheDocument()
  })
})
