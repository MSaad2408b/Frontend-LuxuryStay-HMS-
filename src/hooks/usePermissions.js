import { useAuth } from './useAuth'

export function usePermissions() {
  const { hasPermission, hasRole, user } = useAuth()
  return { hasPermission, hasRole, user, role: user?.role, permissions: user?.permissions || [] }
}

export function PermissionGate({ permission, children, fallback = null }) {
  const { hasPermission } = useAuth()
  if (permission && !hasPermission(permission)) return fallback
  return children
}
