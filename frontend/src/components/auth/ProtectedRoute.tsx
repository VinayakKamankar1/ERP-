import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export function ProtectedRoute() {
  const { isAuthenticated, isSuperAdmin, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#f4f6f8] text-[#1b263b] flex items-center justify-center p-6">
        <div className="rounded-none bg-[#ffffff] border border-[#e5e7eb] border-l-4 border-l-[#3a5a40] px-6 py-4">
          <p className="text-sm font-bold text-[#1b263b]">
            Verifying authentication session...
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !isSuperAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}
