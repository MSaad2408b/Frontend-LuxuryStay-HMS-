import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Check, KeyRound, ShieldCheck, UserCircle } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Input, Textarea } from '../../components/ui/Input'
import { Tabs } from '../../components/ui/Tabs'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { useAuthStore } from '../../store/authStore'
import { authApi } from '../../api/endpoints'
import { passwordSchema, profileSchema } from '../../utils/validation'
import { getErrorMessage } from '../../utils/cn'
import { PERMISSION_LABELS, ROLE_LABEL } from '../../utils/constants'
import { formatDate } from '../../utils/format'
import { NotificationPreferences } from '../shared/NotificationPreferences'

export default function AdminProfile() {
  useDocumentTitle('My profile')
  const { user } = useAuth()
  const setUser = useAuthStore((state) => state.setUser)
  const [tab, setTab] = useState('profile')

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      contact: user?.contact || '',
      address: user?.address || '',
      preferences: user?.preferences || '',
    },
  })

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const profileMutation = useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (data) => {
      setUser(data.user)
      toast.success('Profile updated')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update your profile')),
  })

  const passwordMutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }) => authApi.changePassword({ currentPassword, newPassword }),
    onSuccess: () => {
      passwordForm.reset()
      toast.success('Password changed — other sessions have been signed out')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not change your password')),
  })

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Your account" title="My profile" description="Your details, your password and what the console tells you about." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} size={52} />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-[var(--text)]">{user?.name}</p>
              <p className="truncate text-[11px] text-[var(--muted)]">{user?.email}</p>
            </div>
          </div>

          <dl className="mt-4 space-y-2 text-[11px]">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--muted)]">Role</dt>
              <dd><Badge tone="accent">{ROLE_LABEL[user?.role]}</Badge></dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--muted)]">Member since</dt>
              <dd className="text-[var(--text-soft)]">{formatDate(user?.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--muted)]">Account</dt>
              <dd className="text-[var(--text-soft)]">{user?.isActive ? 'Active' : 'Inactive'}</dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-[var(--border-soft)] pt-3">
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">
              <ShieldCheck size={11} /> Permissions
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {(user?.permissions || []).slice(0, 8).map((permission) => (
                <span key={permission} className="rounded-sm bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] text-[var(--text-soft)]">
                  {PERMISSION_LABELS[permission] || permission}
                </span>
              ))}
              {(user?.permissions || []).length > 8 && (
                <span className="rounded-sm bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                  +{user.permissions.length - 8}
                </span>
              )}
            </div>
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'profile', label: 'Profile' },
              { id: 'security', label: 'Security' },
              { id: 'notifications', label: 'Notifications' },
            ]}
          />

          {tab === 'profile' && (
            <Card>
              <CardHeader title="Personal details" subtitle="Visible to the team on bookings and audit entries." />
              <form
                className="space-y-4 p-5 pt-3"
                onSubmit={profileForm.handleSubmit((values) => profileMutation.mutate(values))}
                noValidate
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="p-name" error={profileForm.formState.errors.name?.message} required>
                    <Input id="p-name" {...profileForm.register('name')} />
                  </Field>
                  <Field label="Phone" htmlFor="p-contact" error={profileForm.formState.errors.contact?.message} required>
                    <Input id="p-contact" {...profileForm.register('contact')} />
                  </Field>
                </div>
                <Field label="Address" htmlFor="p-address" error={profileForm.formState.errors.address?.message} required>
                  <Input id="p-address" {...profileForm.register('address')} />
                </Field>
                <Field label="Working preferences" htmlFor="p-preferences" error={profileForm.formState.errors.preferences?.message} hint="Shift notes, language, anything the rota should know.">
                  <Textarea id="p-preferences" rows={2} placeholder="Prefer mornings. Fluent in French and Arabic." {...profileForm.register('preferences')} />
                </Field>
                <div className="flex justify-end">
                  <Button type="submit" variant="accent" size="sm" loading={profileMutation.isPending}>
                    <Check size={13} /> Save changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {tab === 'security' && (
            <Card>
              <CardHeader title="Password" subtitle="Changing it signs you out everywhere else — a good thing." />
              <form
                className="space-y-4 p-5 pt-3"
                onSubmit={passwordForm.handleSubmit((values) => passwordMutation.mutate(values))}
                noValidate
              >
                <Field label="Current password" htmlFor="s-current" error={passwordForm.formState.errors.currentPassword?.message} required>
                  <Input id="s-current" type="password" autoComplete="current-password" {...passwordForm.register('currentPassword')} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="New password" htmlFor="s-new" error={passwordForm.formState.errors.newPassword?.message} hint="At least 8 characters" required>
                    <Input id="s-new" type="password" autoComplete="new-password" {...passwordForm.register('newPassword')} />
                  </Field>
                  <Field label="Confirm new password" htmlFor="s-confirm" error={passwordForm.formState.errors.confirmPassword?.message} required>
                    <Input id="s-confirm" type="password" autoComplete="new-password" {...passwordForm.register('confirmPassword')} />
                  </Field>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <p className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
                    <KeyRound size={11} /> Refresh tokens are revoked on the server.
                  </p>
                  <Button type="submit" variant="accent" size="sm" loading={passwordMutation.isPending}>
                    Update password
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card>
              <CardHeader title="Notifications" subtitle="What reaches you, and where." />
              <div className="p-5 pt-3">
                <NotificationPreferences />
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
