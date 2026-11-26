import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import AuthLayout from './layouts/AuthLayout'
import AdminLayout from './layouts/AdminLayout'
import GuestLayout from './layouts/GuestLayout'
import { ADMIN_HOME_BY_ROLE } from './layouts/adminNav'

import { AdminRoute, GuestRoute, ProtectedRoute, PublicOnly, RequirePermission, RequireRole } from './routes/guards'
import ErrorBoundary from './components/ErrorBoundary'

import Login from './features/auth/Login'
import Register from './features/auth/Register'
import ForgotPassword from './features/auth/ForgotPassword'
import ResetPassword from './features/auth/ResetPassword'

import AdminOverview from './features/admin/Overview'
import AdminUsers from './features/admin/Users'
import AdminRooms from './features/admin/Rooms'
import AdminBookings from './features/admin/Bookings'
import AdminBookingDetail from './features/admin/BookingDetail'
import AdminInvoices from './features/admin/Invoices'
import AdminInvoiceDetail from './features/admin/InvoiceDetail'
import AdminHousekeeping from './features/admin/Housekeeping'
import AdminMaintenance from './features/admin/Maintenance'
import AdminServiceRequests from './features/admin/ServiceRequests'
import AdminFeedback from './features/admin/Feedback'
import AdminReports from './features/admin/Reports'
import AdminAudit from './features/admin/Audit'
import AdminSettings from './features/admin/Settings'
import AdminProfile from './features/admin/Profile'

import GuestHome from './features/guest/Home'
import GuestRooms from './features/guest/Rooms'
import GuestRoomDetail from './features/guest/RoomDetail'
import GuestBookings from './features/guest/Bookings'
import GuestBookingDetail from './features/guest/BookingDetail'
import GuestInvoices from './features/guest/Invoices'
import GuestServices from './features/guest/Services'
import GuestFeedback from './features/guest/Feedback'
import GuestProfile from './features/guest/Profile'
import GuestHelp from './features/guest/Help'

import NotificationsPage from './features/shared/NotificationsPage'
import NotFound from './pages/NotFound'
import LoadingScreen from './pages/LoadingScreen'

import { useAuth } from './hooks/useAuth'
import { useAuthStore } from './store/authStore'
import { authApi } from './api/endpoints'

function RootRedirect() {
  const { user, status } = useAuth()
  if (status === 'idle' || status === 'loading') return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'guest' ? '/stay' : ADMIN_HOME_BY_ROLE[user.role] || '/admin'} replace />
}

function AdminIndex() {
  const { user } = useAuth()
  return <Navigate to={ADMIN_HOME_BY_ROLE[user?.role] || '/admin/bookings'} replace />
}

/** Bookings and rooms are front-desk surfaces; housekeeping stays on its own board. */
function OpsOnly({ children }) {
  const { user } = useAuth()
  if (user?.role === 'housekeeping') return <Navigate to="/admin/housekeeping" replace />
  return children
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function AuthBootstrap({ children }) {
  const setStatus = useAuthStore((state) => state.setStatus)
  const queryClient = useQueryClient()

  useEffect(() => {
    const { accessToken } = useAuthStore.getState()
    if (!accessToken) {
      setStatus('anonymous')
      return
    }

    setStatus('loading')
    authApi
      .me()
      .then((data) => {
        useAuthStore.getState().setUser(data.user)
        useAuthStore.getState().setStatus('authenticated')
      })
      .catch(() => {
        useAuthStore.getState().clear()
        queryClient.clear()
      })
    // Runs once on boot; later session changes come from login/refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return children
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthBootstrap>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route element={<AuthLayout />}>
            <Route element={<PublicOnly />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminIndex />} />
                <Route
                  path="overview"
                  element={
                    <RequireRole roles={['admin', 'manager']}>
                      <AdminOverview />
                    </RequireRole>
                  }
                />
                <Route
                  path="bookings"
                  element={
                    <OpsOnly>
                      <AdminBookings />
                    </OpsOnly>
                  }
                />
                <Route
                  path="bookings/:id"
                  element={
                    <OpsOnly>
                      <AdminBookingDetail />
                    </OpsOnly>
                  }
                />
                <Route
                  path="rooms"
                  element={
                    <OpsOnly>
                      <AdminRooms />
                    </OpsOnly>
                  }
                />
                <Route
                  path="invoices"
                  element={
                    <RequireRole roles={['admin', 'manager', 'receptionist']}>
                      <AdminInvoices />
                    </RequireRole>
                  }
                />
                <Route
                  path="invoices/:id"
                  element={
                    <RequireRole roles={['admin', 'manager', 'receptionist']}>
                      <AdminInvoiceDetail />
                    </RequireRole>
                  }
                />
                <Route path="housekeeping" element={<AdminHousekeeping />} />
                <Route path="maintenance" element={<AdminMaintenance />} />
                <Route
                  path="service-requests"
                  element={
                    <RequireRole roles={['admin', 'manager', 'receptionist']}>
                      <AdminServiceRequests />
                    </RequireRole>
                  }
                />
                <Route
                  path="reports"
                  element={
                    <RequirePermission permission="view_reports">
                      <AdminReports />
                    </RequirePermission>
                  }
                />
                <Route
                  path="feedback"
                  element={
                    <RequireRole roles={['admin', 'manager']}>
                      <AdminFeedback />
                    </RequireRole>
                  }
                />
                <Route
                  path="audit"
                  element={
                    <RequireRole roles={['admin', 'manager']}>
                      <AdminAudit />
                    </RequireRole>
                  }
                />
                <Route
                  path="users"
                  element={
                    <RequireRole roles={['admin']}>
                      <AdminUsers />
                    </RequireRole>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <RequireRole roles={['admin']}>
                      <AdminSettings />
                    </RequireRole>
                  }
                />
                <Route path="profile" element={<AdminProfile />} />
                <Route path="notifications" element={<NotificationsPage />} />
              </Route>
            </Route>

            <Route element={<GuestRoute />}>
              <Route path="/stay" element={<GuestLayout />}>
                <Route index element={<GuestHome />} />
                <Route path="rooms" element={<GuestRooms />} />
                <Route path="rooms/:id" element={<GuestRoomDetail />} />
                <Route path="bookings" element={<GuestBookings />} />
                <Route path="bookings/:id" element={<GuestBookingDetail />} />
                <Route path="invoices" element={<GuestInvoices />} />
                <Route path="services" element={<GuestServices />} />
                <Route path="feedback" element={<GuestFeedback />} />
                <Route path="profile" element={<GuestProfile />} />
                <Route path="help" element={<GuestHelp />} />
                <Route path="notifications" element={<NotificationsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthBootstrap>
    </ErrorBoundary>
  )
}
