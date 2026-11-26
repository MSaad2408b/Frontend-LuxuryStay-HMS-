import { Link } from 'react-router-dom'
import { ArrowLeft, LifeBuoy } from 'lucide-react'
import { Logo } from '../components/ui/Logo'
import { LostKey } from '../components/ui/Illustrations'
import { useAuth } from '../hooks/useAuth'

export default function NotFound() {
  const { user } = useAuth()
  const home = !user ? '/login' : user.role === 'guest' ? '/stay' : '/admin'

  return (
    <div className="theme-guest flex min-h-screen flex-col bg-paper text-stone-900">
      <header className="mx-auto flex h-20 w-full max-w-5xl items-center px-6">
        <Logo to={home} />
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <LostKey className="h-44 w-60" />
        <p className="mt-6 text-2xs font-semibold uppercase tracking-[0.2em] text-stone-400">Error 404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.01em] text-stone-900">
          This door does not open
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-stone-500">
          The page you were looking for has checked out. Try the lobby — or ask the front desk if you are
          sure it existed.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Link
            to={home}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-stone-900 px-4 text-sm font-medium text-white transition-colors hover:bg-stone-800"
          >
            <ArrowLeft size={15} />
            Back to {user?.role === 'guest' ? 'your stay' : 'the console'}
          </Link>
          {(!user || user.role === 'guest') && (
            <Link
              to="/stay/help"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-200 bg-white px-4 text-sm text-stone-700 transition-colors hover:bg-sand-50"
            >
              <LifeBuoy size={15} />
              Contact support
            </Link>
          )}
        </div>
      </main>
      <p className="pb-8 text-center text-[11px] text-stone-400">LuxuryStay · 14 Harbour Walk</p>
    </div>
  )
}
