import { Link, Outlet } from 'react-router-dom'
import { Logo } from '../components/ui/Logo'
import { ThemeProvider } from '../components/ui/theme'
import { IMAGES } from '../utils/constants'

export default function AuthLayout() {
  return (
    <ThemeProvider value="theme-auth">
      <div className="theme-auth min-h-screen bg-paper lg:grid lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative hidden overflow-hidden bg-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-10">
          <img
            src={IMAGES.lobby}
            alt="The LuxuryStay lobby at dusk"
            className="absolute inset-0 h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/25" />
          <div className="absolute inset-0 grid-noise opacity-40" />

          <div className="relative">
            <Logo tone="light" to="/login" showTagline />
          </div>

          <div className="relative max-w-md">
            <p className="font-display text-[26px] leading-[1.35] tracking-[-0.01em] text-white">
              “The quiet kind of luxury — everything handled before you think to ask.”
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.22em] text-white/45">Front desk · 24 hours</p>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-white/65">
              <span>Late check-out on request</span>
              <span className="text-white/25">·</span>
              <span>Airport transfers</span>
              <span className="text-white/25">·</span>
              <span>Breakfast until 11</span>
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen flex-col px-5 py-7 sm:px-10">
          <div className="lg:hidden">
            <Logo to="/login" />
          </div>

          <div className="flex flex-1 items-center justify-center py-8">
            <div className="w-full max-w-[400px]">
              <Outlet />
            </div>
          </div>

          <p className="text-center text-[11px] text-stone-400">
            © 2026 LuxuryStay · <Link to="/login" className="underline underline-offset-2 hover:text-stone-600">Guest portal</Link> ·{' '}
            <Link to="/login" className="underline underline-offset-2 hover:text-stone-600">Staff sign-in</Link>
          </p>
        </div>
      </div>
    </ThemeProvider>
  )
}
