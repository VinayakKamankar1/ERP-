import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DesktopNavBar } from '@/components/navigation/DesktopNavBar'
import { MobileNavDrawer } from '@/components/navigation/MobileNavDrawer'
import { TopUtilityBar } from '@/components/navigation/TopUtilityBar'
import { findNavigationMatch } from '@/config/navigation'
import { useAuth } from '@/hooks/useAuth'

export function SuperAdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const activeMatch = findNavigationMatch(location.pathname)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-[#1b263b] flex flex-col overflow-x-clip">
      <TopUtilityBar
        pageTitle={activeMatch.pageTitle}
        breadcrumbs={activeMatch.breadcrumbs}
        user={user}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onLogout={handleLogout}
      />

      <DesktopNavBar activeMatch={activeMatch} />

      <MobileNavDrawer
        open={mobileMenuOpen}
        activeMatch={activeMatch}
        user={user}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className="flex-1 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  )
}
