import { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { BellRing } from 'lucide-react'
import { Toggle } from '../../components/ui/Toggle'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Skeleton'
import { notificationsApi } from '../../api/endpoints'
import { getErrorMessage } from '../../utils/cn'

const TYPES = [
  { id: 'booking', label: 'Bookings', hint: 'Confirmations, changes, check-in and check-out' },
  { id: 'service', label: 'Service requests', hint: 'Room service, cars, laundry' },
  { id: 'housekeeping', label: 'Housekeeping', hint: 'Cleaning and room turnover' },
  { id: 'maintenance', label: 'Maintenance', hint: 'Reported issues and resolutions' },
  { id: 'system', label: 'System', hint: 'Account, security and platform notices' },
  { id: 'general', label: 'General', hint: 'Everything else from the front desk' },
]

export function NotificationPreferences() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: notificationsApi.preferences,
  })

  const [email, setEmail] = useState(true)
  const [inApp, setInApp] = useState(true)
  const [types, setTypes] = useState([])

  useEffect(() => {
    if (!data?.preferences) return
    setEmail(Boolean(data.preferences.email))
    setInApp(Boolean(data.preferences.inApp))
    setTypes(data.preferences.types || [])
  }, [data])

  const mutation = useMutation({
    mutationFn: () => notificationsApi.updatePreferences({ email, inApp, types }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] })
      toast.success('Notification preferences saved')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not save preferences')),
  })

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-lg border border-[var(--border)] p-4">
        <Toggle
          checked={email}
          onChange={setEmail}
          label="Email notifications"
          description="Only for things that need your attention. No newsletters unless you asked for them."
        />
        <div className="border-t border-[var(--border-soft)] pt-4">
          <Toggle
            checked={inApp}
            onChange={setInApp}
            label="In-app notifications"
            description="The bell in the corner. Fastest way to catch a new request."
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-[var(--text)]">What you want to hear about</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {TYPES.map((type) => {
            const checked = types.includes(type.id)
            return (
              <label
                key={type.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-md border border-[var(--border)] px-3 py-2.5 transition-colors hover:border-[var(--muted)]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setTypes((prev) => (prev.includes(type.id) ? prev.filter((item) => item !== type.id) : [...prev, type.id]))
                  }
                  className="mt-0.5 h-3.5 w-3.5 rounded-sm accent-[var(--ring)]"
                />
                <span>
                  <span className="block text-xs text-[var(--text)]">{type.label}</span>
                  <span className="block text-[10px] leading-4 text-[var(--muted)]">{type.hint}</span>
                </span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
          <BellRing size={12} /> The API stores these against your account, not the browser.
        </p>
        <Button variant="accent" size="sm" onClick={() => mutation.mutate()} loading={mutation.isPending}>
          Save preferences
        </Button>
      </div>
    </div>
  )
}
