import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  UserCircle,
  X,
} from 'lucide-react'
import { Logo } from '../components/ui/Logo'
import { Avatar } from '../components/ui/Avatar'
import { NotificationsMenu } from '../components/NotificationsMenu'
import { Dropdown } from '../components/ui/Dropdown'
import { CommandPalette } from '../components/admin/CommandPalette'
import { ConfirmHost } from '../components/ui/confirm'
import { ThemeProvider } from '../components/ui/theme'
import { useAuth } from '../hooks/useAuth'
import { useUiStore } from '../store/uiStore'
import { useAuthStore } from '../store/authStore'
import { adminApi, authApi } from '../api/endpoints'
import { navForUser, ADMIN_HOME_BY_ROLE } from './adminNav'
import { ROLE_LABEL } from '../utils/constants'
import { cn } from '../utils/cn'

const CRUMBS = {
  overview: 'Overview',
  bookings: 'Bookings',
  rooms: 'Rooms',
  invoices: 'Invoices',
  housekeeping: 'Housekeeping',
  maintenance: 'Maintenance',
  'service-requests': 'Service requests',
  reports: 'Reports',
  feedback: 'Feedback',
  audit: 'Audit log',
  users: 'Users & roles',
  settings: 'Settings',
  profile: 'My profile',
  notifications: 'Notifications',
}

function SidebarContent({ collapsed, onNavigate, inDrawer = false }) {
  const { user } = useAuth()
  const groups = navForUser(user)

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 shrink-0 items-center px-4', collapsed ? 'justify-center px-0' : 'justify-between')}>
        <Logo tone="light" compact={collapsed} to={ADMIN_HOME_BY_ROLE[user?.role] || '/admin/overview'} />
        {!collapsed && !inDrawer && (
          <button
            type="button"
            onClick={() => useUiStore.getState().toggleSidebar()}
            aria-label="Collapse sidebar"
            className="rounded-md p-1.5 text-[#6F809C] transition-colors hover:bg-[#162034] hover:text-[#E8EDF6]"
          >
            <PanelLeftClose size={16} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pb-4">
        {groups.map((group) => (
          <div key={group.label} className="mb-4">
            {!collapsed && (
              <p className="px-2 pb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#5E6E8C]">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-2.5 rounded-md py-2 text-[13px] transition-colors duration-150',
                      collapsed ? 'justify-center px-0' : 'px-2.5',
                      isActive
                        ? 'bg-[#162034] text-[#F3F6FB]'
                        : 'text-[#93A3BF] hover:bg-[#111A2C] hover:text-[#E8EDF6]'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          'absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r bg-accent transition-opacity',
                          isActive ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                      <item.icon size={16} strokeWidth={1.8} className="shrink-0" />
                      <span className={cn('truncate', collapsed && 'sr-only')}>{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {collapsed && !inDrawer && (
        <button
          type="button"
          onClick={() => useUiStore.getState().toggleSidebar()}
          aria-label="Expand sidebar"
          className="mx-auto mb-3 rounded-md p-1.5 text-[#6F809C] transition-colors hover:bg-[#162034] hover:text-[#E8EDF6]"
        >
          <PanelLeftOpen size={16} />
        </button>
      )}

      <SidebarFooter collapsed={collapsed} />
    </div>
  )
}

function SidebarFooter({ collapsed }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const refreshToken = useAuthStore((state) => state.refreshToken)
  const clear = useAuthStore((state) => state.clear)

  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: adminApi.health,
    refetchInterval: 60000,
    retry: false,
  })

  const online = health?.status === 'ok'

  const signOut = async () => {
    try {
      await authApi.logout(refreshToken)
    } catch {
      // Even if the API is unreachable, clear the local session.
    }
    clear()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <div className="shrink-0 border-t border-[#1E2A41] p-2.5">
      <div className={cn('flex items-center gap-2 rounded-md px-1.5 py-1.5', collapsed && 'justify-center px-0')}>
        <span
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', online ? 'bg-mint' : 'bg-accent')}
          title={online ? 'API connected' : 'API unreachable'}
        />
        <span className={cn('text-[10px] uppercase tracking-[0.1em] text-[#6F809C]', collapsed && 'sr-only')}>
          {online ? 'API live' : 'API offline'}
        </span>
      </div>

      <div className={cn('mt-1 flex items-center gap-2.5 rounded-md p-1.5', collapsed ? 'justify-center' : 'hover:bg-[#111A2C]')}>
        <Avatar name={user?.name} size={28} />
        <div className={cn('min-w-0 flex-1', collapsed && 'hidden')}>
          <p className="truncate text-xs font-medium text-[#E8EDF6]">{user?.name}</p>
          <p className="truncate text-[10px] text-[#7F90AC]">{ROLE_LABEL[user?.role] || user?.role}</p>
        </div>
        {!collapsed && (
          <button
            type="button"
            onClick={signOut}
            aria-label="Sign out"
            className="rounded-md p-1.5 text-[#6F809C] transition-colors hover:bg-[#162034] hover:text-[#E8EDF6]"
          >
            <LogOut size={14} />
          </button>
        )}
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { user, firstName } = useAuth()
  const collapsed = useUiStore((state) => state.sidebarCollapsed)
  const mobileOpen = useUiStore((state) => state.mobileNavOpen)
  const setMobileNav = useUiStore((state) => state.setMobileNav)
  const setCommandOpen = useUiStore((state) => state.setCommandOpen)
  const refreshToken = useAuthStore((state) => state.refreshToken)
  const clear = useAuthStore((state) => state.clear)

  useEffect(() => {
    setMobileNav(false)
  }, [location.pathname, setMobileNav])

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setCommandOpen])

  const segments = location.pathname.split('/').filter(Boolean)
  const section = segments[1]
  const isDetail = segments.length > 2

  const signOut = async () => {
    try {
      await authApi.logout(refreshToken)
    } catch {
      // ignore network failure
    }
    clear()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <ThemeProvider value="theme-admin">
      <div className="theme-admin min-h-screen bg-[#0B1220] text-[#E8EDF6]">
        <a
          href="#admin-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-ink-950"
        >
          Skip to content
        </a>

        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 hidden border-r border-[#1E2A41] bg-[#0B1220] transition-[width] duration-200 ease-swift lg:block',
            collapsed ? 'w-[76px]' : 'w-[248px]'
          )}
        >
          <SidebarContent collapsed={collapsed} />
        </aside>

        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-0 bg-ink-950/70"
                onClick={() => setMobileNav(false)}
              />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                className="relative h-full w-[264px] border-r border-[#1E2A41] bg-[#0B1220]"
              >
                <button
                  type="button"
                  onClick={() => setMobileNav(false)}
                  aria-label="Close navigation"
                  className="absolute right-3 top-4 z-10 rounded-md p-1.5 text-[#7F90AC] hover:bg-[#162034] hover:text-white"
                >
                  <X size={16} />
                </button>
                <SidebarContent collapsed={false} inDrawer onNavigate={() => setMobileNav(false)} />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className={cn('flex min-h-screen flex-col transition-[padding] duration-200 ease-swift', collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]')}>
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-[#1E2A41] bg-[#0B1220]/90 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              onClick={() => setMobileNav(true)}
              aria-label="Open navigation"
              className="rounded-md p-1.5 text-[#93A3BF] transition-colors hover:bg-[#162034] hover:text-white lg:hidden"
            >
              <Menu size={18} />
            </button>

            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-xs sm:flex">
              <span className="text-[#5E6E8C]">Console</span>
              {section && (
                <>
                  <ChevronRight size={12} className="text-[#3A4A69]" />
                  <span className={cn(isDetail ? 'text-[#7F90AC]' : 'text-[#D5DEEC]')}>
                    {CRUMBS[section] || section}
                  </span>
                </>
              )}
              {isDetail && (
                <>
                  <ChevronRight size={12} className="text-[#3A4A69]" />
                  <span className="truncate text-[#D5DEEC]">Detail</span>
                </>
              )}
            </nav>

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="hidden h-8 items-center gap-2 rounded-md border border-[#1E2A41] bg-[#0E1626] px-2.5 text-[11px] text-[#7F90AC] transition-colors hover:border-[#2A3A57] hover:text-[#B7C3D6] md:flex"
              >
                <Search size={13} />
                <span className="pr-6">Search or jump to…</span>
                <kbd className="rounded border border-[#22304A] px-1 py-0.5 text-[9px]">⌘K</kbd>
              </button>

              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Search"
                className="rounded-md p-1.5 text-[#93A3BF] hover:bg-[#162034] hover:text-white md:hidden"
              >
                <Search size={17} />
              </button>

              <NotificationsMenu viewAllPath="/admin/notifications" />

              <span className="mx-1 hidden h-5 w-px bg-[#1E2A41] sm:block" />

              <Dropdown
                panelClassName="w-48"
                trigger={
                  <span className="flex items-center gap-2 rounded-md p-1 pr-1.5 transition-colors hover:bg-[#162034]">
                    <Avatar name={user?.name} size={26} />
                    <span className="hidden text-left lg:block">
                      <span className="block max-w-[120px] truncate text-[11px] font-medium leading-3 text-[#E8EDF6]">
                        {firstName}
                      </span>
                      <span className="block text-[9px] uppercase tracking-wider text-[#6F809C]">
                        {ROLE_LABEL[user?.role]}
                      </span>
                    </span>
                    <ChevronDown size={13} className="hidden text-[#6F809C] lg:block" />
                  </span>
                }
                items={[
                  { label: 'My profile', icon: UserCircle, onClick: () => navigate('/admin/profile') },
                  { separator: true },
                  { label: 'Sign out', icon: LogOut, danger: true, onClick: signOut },
                ]}
              />
            </div>
          </header>

          <main id="admin-main" className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
            >
              <Outlet />
            </motion.div>
          </main>
        </div>

        <CommandPalette />
        <ConfirmHost />
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: { background: '#111A2C', border: '1px solid #1E2A41', color: '#E8EDF6' },
          }}
        />
      </div>
    </ThemeProvider>
  )
}
