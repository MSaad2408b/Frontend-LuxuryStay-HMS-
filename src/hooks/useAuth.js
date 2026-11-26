import { useCallback } from 'react'
import { useAuthStore } from '../store/authStore'

export function useAuth() {
  const user = useAuthStore((state) => state.user)
  const status = useAuthStore((state) => state.status)

  const hasPermission = useCallback(
    (permission) => {
      if (!user) return false
      if (user.role === 'admin') return true
      return (user.permissions || []).includes(permission)
    },
    [user]
  )

  const hasRole = useCallback((...roles) => roles.flat().includes(user?.role), [user])

  return {
    user,
    status,
    isAuthenticated: Boolean(user) && status === 'authenticated',
    isStaff: Boolean(user) && user.role !== 'guest',
    isGuest: user?.role === 'guest',
    firstName: user?.name?.split(' ')[0] || 'there',
    hasPermission,
    hasRole,
  }
}
