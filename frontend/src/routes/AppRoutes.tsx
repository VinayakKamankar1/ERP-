import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { SuperAdminLayout } from '@/layouts/SuperAdminLayout'
import { LoginPage } from '@/pages/LoginPage'
import { AdmissionCreatePage } from '@/pages/super-admin/admissions/AdmissionCreatePage'
import { AdmissionDetailsPage } from '@/pages/super-admin/admissions/AdmissionDetailsPage'
import { AdmissionEditPage } from '@/pages/super-admin/admissions/AdmissionEditPage'
import { AdmissionsListPage } from '@/pages/super-admin/admissions/AdmissionsListPage'
import { FacultyCreatePage } from '@/pages/super-admin/faculty/FacultyCreatePage'
import { FacultyDetailsPage } from '@/pages/super-admin/faculty/FacultyDetailsPage'
import { FacultyDirectoryPage } from '@/pages/super-admin/faculty/FacultyDirectoryPage'
import { FacultyEditPage } from '@/pages/super-admin/faculty/FacultyEditPage'
import { ModulePlaceholderPage } from '@/pages/super-admin/ModulePlaceholderPage'
import { SuperAdminDashboardPage } from '@/pages/super-admin/SuperAdminDashboardPage'
import { UserCreatePage } from '@/pages/super-admin/users/UserCreatePage'
import { UserDetailsPage } from '@/pages/super-admin/users/UserDetailsPage'
import { UserEditPage } from '@/pages/super-admin/users/UserEditPage'
import { UserManagementPage } from '@/pages/super-admin/users/UserManagementPage'
import { SystemCheckPage } from '@/pages/SystemCheckPage'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/system-check" element={<SystemCheckPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/super-admin" element={<SuperAdminLayout />}>
            <Route index element={<SuperAdminDashboardPage />} />

            <Route
              path="administrator/users"
              element={<UserManagementPage />}
            />
            <Route
              path="administrator/users/create"
              element={<UserCreatePage />}
            />
            <Route
              path="administrator/users/:id"
              element={<UserDetailsPage />}
            />
            <Route
              path="administrator/users/:id/edit"
              element={<UserEditPage />}
            />

            <Route
              path="administrator/admissions"
              element={<AdmissionsListPage />}
            />
            <Route
              path="administrator/admissions/create"
              element={<AdmissionCreatePage />}
            />
            <Route
              path="administrator/admissions/:id"
              element={<AdmissionDetailsPage />}
            />
            <Route
              path="administrator/admissions/:id/edit"
              element={<AdmissionEditPage />}
            />
            <Route
              path="administrator/admissions/:id/review"
              element={<AdmissionDetailsPage />}
            />

            <Route
              path="operations/faculty"
              element={<FacultyDirectoryPage />}
            />
            <Route
              path="operations/faculty/create"
              element={<FacultyCreatePage />}
            />
            <Route
              path="operations/faculty/:id"
              element={<FacultyDetailsPage />}
            />
            <Route
              path="operations/faculty/:id/edit"
              element={<FacultyEditPage />}
            />

            <Route path="administrator/*" element={<ModulePlaceholderPage />} />
            <Route path="academic/*" element={<ModulePlaceholderPage />} />
            <Route path="finance/*" element={<ModulePlaceholderPage />} />
            <Route path="operations/*" element={<ModulePlaceholderPage />} />
            <Route path="system/*" element={<ModulePlaceholderPage />} />
            <Route path="*" element={<Navigate to="/super-admin" replace />} />
          </Route>
          <Route path="/" element={<Navigate to="/super-admin" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
