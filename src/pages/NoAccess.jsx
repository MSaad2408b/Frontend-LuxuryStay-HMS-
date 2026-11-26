import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ADMIN_HOME_BY_ROLE } from '../layouts/adminNav'
import { ROLE_LABEL } from '../utils/constants'

export default function NoAccess() {
  const { user } = useAuth()
  const home = ADMIN_HOME_BY_ROLE[user?.role] || '/admin'

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent">
          <Lock size={18} />
        </span>
        <h2 className="mt-4 font-display text-base font-semibold text-[var(--text)]">Not on your floor</h2>
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
          This area needs a permission your {ROLE_LABEL[user?.role] || 'current'} role does not carry. If you
          need it, ask an administrator to adjust your access.
        </p>
        <Link
          to={home}
          className="mt-5 inline-flex h-9 items-center rounded-md bg-accent px-4 text-xs font-semibold text-ink-950 transition-colors hover:bg-accent-soft"
        >
          Back to your dashboard
        </Link>
      </div>
    </div>
  )
}
