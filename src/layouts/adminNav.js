import {
  BarChart3,
  BedDouble,
  CalendarDays,
  ConciergeBell,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  ScrollText,
  Settings,
  Sparkles,
  UserCircle,
  Users,
  Wrench,
} from 'lucide-react'

export const ADMIN_NAV = [
  {
    label: 'Operations',
    items: [
      {
        to: '/admin/overview',
        label: 'Overview',
        icon: LayoutDashboard,
        roles: ['admin', 'manager'],
      },
      {
        to: '/admin/bookings',
        label: 'Bookings',
        icon: CalendarDays,
        roles: ['admin', 'manager', 'receptionist'],
      },
      {
        to: '/admin/rooms',
        label: 'Rooms',
        icon: BedDouble,
        roles: ['admin', 'manager', 'receptionist'],
      },
      {
        to: '/admin/invoices',
        label: 'Invoices',
        icon: Receipt,
        roles: ['admin', 'manager', 'receptionist'],
      },
      { to: '/admin/housekeeping', label: 'Housekeeping', icon: Sparkles },
      { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
      {
        to: '/admin/service-requests',
        label: 'Service requests',
        icon: ConciergeBell,
        roles: ['admin', 'manager', 'receptionist'],
      },
    ],
  },
  {
    label: 'Insight',
    items: [
      { to: '/admin/reports', label: 'Reports', icon: BarChart3, permission: 'view_reports' },
      { to: '/admin/feedback', label: 'Feedback', icon: MessageSquare, roles: ['admin', 'manager'] },
      { to: '/admin/audit', label: 'Audit log', icon: ScrollText, roles: ['admin', 'manager'] },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/users', label: 'Users & roles', icon: Users, roles: ['admin'] },
      { to: '/admin/settings', label: 'Settings', icon: Settings, roles: ['admin'] },
      { to: '/admin/profile', label: 'My profile', icon: UserCircle },
    ],
  },
]

export const canSeeNavItem = (user, item) => {
  if (!user) return false
  if (item.roles && !item.roles.includes(user.role)) return false
  if (item.permission && user.role !== 'admin' && !(user.permissions || []).includes(item.permission)) {
    return false
  }
  return true
}

export const navForUser = (user) =>
  ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => canSeeNavItem(user, item)),
  })).filter((group) => group.items.length > 0)

export const ADMIN_HOME_BY_ROLE = {
  admin: '/admin/overview',
  manager: '/admin/overview',
  receptionist: '/admin/bookings',
  housekeeping: '/admin/housekeeping',
}
