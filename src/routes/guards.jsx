import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ADMIN_HOME_BY_ROLE } from '../layouts/adminNav'
import LoadingScreen from '../pages/LoadingScreen'
import NoAccess from '../pages/NoAccess'

export function ProtectedRoute() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'idle' || status === 'loading') return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function AdminRoute() {
  const { user, status } = useAuth()

  if (status === 'idle' || status === 'loading') return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'guest') return <Navigate to="/stay" replace />
  return <Outlet />
}

export function GuestRoute() {
  const { user, status } = useAuth()

  if (status === 'idle' || status === 'loading') return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'guest') return <Navigate to={ADMIN_HOME_BY_ROLE[user.role] || '/admin'} replace />
  return <Outlet />
}

export function PublicOnly() {
  const { user } = useAuth()
  if (user) {
    return <Navigate to={user.role === 'guest' ? '/stay' : ADMIN_HOME_BY_ROLE[user.role] || '/admin'} replace />
  }
  return <Outlet />
}

export function RequirePermission({ permission, children }) {
  const { hasPermission } = useAuth()
  if (!hasPermission(permission)) return <NoAccess />
  return children
}

export function RequireRole({ roles, children }) {
  const { hasRole } = useAuth()
  if (!hasRole(roles)) return <NoAccess />
  return children
}
