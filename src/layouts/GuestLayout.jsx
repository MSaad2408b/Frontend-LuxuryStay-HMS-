import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { BedDouble, CalendarDays, ConciergeBell, HelpCircle, Home, LifeBuoy, LogOut, Receipt, Sparkles, UserCircle } from 'lucide-react'
import { Logo } from '../components/ui/Logo'
import { Avatar } from '../components/ui/Avatar'
import { Dropdown } from '../components/ui/Dropdown'
import { NotificationsMenu } from '../components/NotificationsMenu'
import { ConfirmHost } from '../components/ui/confirm'
import { ThemeProvider } from '../components/ui/theme'
import { useAuth } from '../hooks/useAuth'
import { useAuthStore } from '../store/authStore'
import { authApi } from '../api/endpoints'
import { cn } from '../utils/cn'

const NAV = [
  { to: '/stay', label: 'Home', icon: Home, end: true },
  { to: '/stay/rooms', label: 'Rooms', icon: null },
  { to: '/stay/bookings', label: 'My stays', icon: CalendarDays },
  { to: '/stay/services', label: 'Services', icon: null },
  { to: '/stay/help', label: 'Help', icon: null },
]

const MOBILE_NAV = [
  { to: '/stay', label: 'Home', icon: Home, end: true },
  { to: '/stay/rooms', label: 'Rooms', icon: BedDouble },
  { to: '/stay/bookings', label: 'Stays', icon: CalendarDays },
  { to: '/stay/services', label: 'Services', icon: ConciergeBell },
  { to: '/stay/help', label: 'Help', icon: LifeBuoy },
]

export default function GuestLayout() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { user, firstName } = useAuth()
  const refreshToken = useAuthStore((state) => state.refreshToken)
  const clear = useAuthStore((state) => state.clear)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  const signOut = async () => {
    try {
      await authApi.logout(refreshToken)
    } catch {
      // local sign-out still applies
    }
    clear()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <ThemeProvider value="theme-guest">
      <div className="theme-guest flex min-h-screen flex-col bg-paper text-stone-900">
        <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-paper/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6">
            <Logo to="/stay" />

            <nav aria-label="Guest navigation" className="hidden items-center gap-1 md:flex">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-full px-3 py-1.5 text-[13px] transition-colors',
                      isActive
                        ? 'bg-sand-100 font-medium text-stone-900'
                        : 'text-stone-500 hover:bg-sand-50 hover:text-stone-900'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <NotificationsMenu viewAllPath="/stay/notifications" />
              <Dropdown
                panelClassName="w-52"
                trigger={
                  <span className="ml-1 flex items-center gap-2 rounded-full p-0.5 pr-2 transition-colors hover:bg-sand-100">
                    <Avatar name={user?.name} size={30} />
                    <span className="hidden text-xs font-medium text-stone-700 sm:block">{firstName}</span>
                  </span>
                }
                items={[
                  { label: 'My profile', icon: UserCircle, onClick: () => navigate('/stay/profile') },
                  { label: 'Invoices', icon: Receipt, onClick: () => navigate('/stay/invoices') },
                  { label: 'Help & support', icon: HelpCircle, onClick: () => navigate('/stay/help') },
                  { separator: true },
                  { label: 'Sign out', icon: LogOut, danger: true, onClick: signOut },
                ]}
              />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-16">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
          >
            <Outlet />
          </motion.div>
        </main>

        <footer className="hidden border-t border-stone-200 bg-white md:block">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Logo to="/stay" />
              <p className="mt-3 max-w-[220px] text-xs leading-5 text-stone-500">
                14 Harbour Walk, Riverside District. A small hotel with a long memory.
              </p>
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-stone-400">Your stay</p>
              <ul className="mt-3 space-y-2 text-xs text-stone-600">
                <li><NavLink to="/stay/bookings" className="hover:text-stone-900">My bookings</NavLink></li>
                <li><NavLink to="/stay/invoices" className="hover:text-stone-900">Invoices</NavLink></li>
                <li><NavLink to="/stay/services" className="hover:text-stone-900">Room service</NavLink></li>
              </ul>
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-stone-400">The hotel</p>
              <ul className="mt-3 space-y-2 text-xs text-stone-600">
                <li><NavLink to="/stay/rooms" className="hover:text-stone-900">Rooms &amp; suites</NavLink></li>
                <li><NavLink to="/stay/feedback" className="hover:text-stone-900">Leave feedback</NavLink></li>
                <li><NavLink to="/stay/help" className="hover:text-stone-900">Help &amp; support</NavLink></li>
              </ul>
            </div>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-stone-400">Front desk</p>
              <ul className="mt-3 space-y-2 text-xs text-stone-600">
                <li>Open 24 hours</li>
                <li>+1 (415) 555-0134</li>
                <li>stay@luxurystay.example</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-stone-100 py-4 text-center text-[11px] text-stone-400">
            © 2026 LuxuryStay · Privacy · Terms · Made for slow mornings
          </div>
        </footer>

        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        >
          <div className="grid grid-cols-5">
            {MOBILE_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10px] transition-colors',
                    isActive ? 'font-medium text-clay-600' : 'text-stone-400'
                  )
                }
              >
                <item.icon size={18} strokeWidth={1.8} />
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        <ConfirmHost />
        <Toaster theme="light" position="bottom-center" offset={80} toastOptions={{ style: { borderRadius: '12px' } }} />
      </div>
    </ThemeProvider>
  )
}
