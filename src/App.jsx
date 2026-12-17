import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import DepartmentsPage from './pages/DepartmentsPage'
import DepartmentDetailPage from './pages/DepartmentDetailPage'
import ServiceViewerPage from './pages/ServiceViewerPage'
import NotFoundPage from './pages/NotFoundPage'
import OrgChartPage from './pages/OrgChartPage'
import RosterPage from './pages/RosterPage'
import SopPage from './pages/hr/SopPage'
import CollateralPage from './pages/ops/CollateralPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminsPage from './pages/admin/AdminsPage'
import DepartmentsAdminPage from './pages/admin/DepartmentsAdminPage'
import ServicesAdminPage from './pages/admin/ServicesAdminPage'
import LoginsPage from './pages/admin/LoginsPage'
import ActivityLogPage from './pages/admin/ActivityLogPage'

export default function App() {
  return (
    <Routes>
      {/* Admin sign-in only; browsing the portal needs no login */}
      <Route path="/login" element={<LoginPage />} />

      <Route element={<AppLayout />}>
        {/* Open to everyone */}
        <Route index element={<DepartmentsPage />} />
        <Route path="departments/:deptId" element={<DepartmentDetailPage />} />
        <Route path="departments/:deptId/services/:serviceId" element={<ServiceViewerPage />} />
        {/* One org chart, reachable from every department it's linked to */}
        <Route path="org-chart" element={<OrgChartPage />} />
        <Route path="departments/:deptId/org-chart" element={<OrgChartPage />} />
        {/* Reservations roster from Dropbox (PIN protected) */}
        <Route path="roster" element={<RosterPage />} />
        <Route path="departments/:deptId/roster" element={<RosterPage />} />
        <Route path="departments/:deptId/sops" element={<SopPage />} />
        <Route path="departments/:deptId/collateral" element={<CollateralPage />} />

        {/* Admin console */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="services" replace />} />
            <Route path="services" element={<ServicesAdminPage />} />
            <Route path="departments" element={<DepartmentsAdminPage />} />
            <Route path="logins" element={<LoginsPage />} />
            <Route path="admins" element={<AdminsPage />} />
            <Route path="activity" element={<ActivityLogPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}