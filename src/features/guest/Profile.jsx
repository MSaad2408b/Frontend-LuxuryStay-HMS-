import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertTriangle, Check, Download, KeyRound, ShieldCheck, Trash2 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Field, Input, Textarea } from '../../components/ui/Input'
import { Toggle } from '../../components/ui/Toggle'
import { Modal } from '../../components/ui/Modal'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { useAuthStore } from '../../store/authStore'
import { authApi, privacyApi } from '../../api/endpoints'
import { passwordSchema, profileSchema } from '../../utils/validation'
import { downloadBlob, formatDate } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'
import { NotificationPreferences } from '../shared/NotificationPreferences'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Password' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy' },
]

export default function GuestProfile() {
  useDocumentTitle('Your profile')
  const navigate = useNavigate()
  const { user } = useAuth()
  const setUser = useAuthStore((state) => state.setUser)
  const clear = useAuthStore((state) => state.clear)
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((item) => item.id === params.get('tab')) ? params.get('tab') : 'profile'

  const [marketing, setMarketing] = useState(Boolean(user?.privacyConsent?.marketing))
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteText, setDeleteText] = useState('')
  const [deleteReason, setDeleteReason] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const consentQuery = useQuery({ queryKey: ['privacy-consent'], queryFn: privacyApi.consent })

  useEffect(() => {
    if (consentQuery.data?.consent) setMarketing(Boolean(consentQuery.data.consent.marketing))
  }, [consentQuery.data])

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
      toast.success('Saved')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not save your details')),
  })

  const passwordMutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }) => authApi.changePassword({ currentPassword, newPassword }),
    onSuccess: () => {
      passwordForm.reset()
      toast.success('Password changed. Other devices are signed out.')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not change your password')),
  })

  const consentMutation = useMutation({
    mutationFn: () => privacyApi.updateConsent({ privacyPolicy: true, marketing, version: consentQuery.data?.version }),
    onSuccess: (data) => {
      consentQuery.refetch()
      setUser({ ...user, privacyConsent: data.consent })
      toast.success('Privacy choices saved')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not save your choices')),
  })

  const deleteMutation = useMutation({
    mutationFn: () => privacyApi.deleteMe({ confirm: 'DELETE', reason: deleteReason }),
    onSuccess: () => {
      clear()
      toast.success('Your account has been anonymised')
      navigate('/login', { replace: true })
    },
    onError: (error) => setDeleteError(getErrorMessage(error, 'Could not delete your account')),
  })

  const onExport = async () => {
    try {
      const data = await privacyApi.exportData()
      downloadBlob(JSON.stringify(data, null, 2), 'luxurystay-my-data.json', 'application/json')
      toast.success('Your data is downloading')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Export failed'))
    }
  }

  const setTab = (id) => {
    const next = new URLSearchParams(params)
    next.set('tab', id)
    setParams(next, { replace: true })
  }

  const consent = consentQuery.data?.consent
  const consentActive = Boolean(consent?.privacyPolicy)

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">Your account</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">Profile &amp; preferences</h1>
        <p className="mt-1.5 text-sm text-stone-500">The details we use to look after you, and the ones you control.</p>
      </header>

      <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
        <Avatar name={user?.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold text-stone-900">{user?.name}</p>
          <p className="text-xs text-stone-500">{user?.email}</p>
          <p className="mt-0.5 text-[10px] text-stone-400">Guest since {formatDate(user?.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={consentActive ? 'success' : 'warning'} dot>
            {consentActive ? 'Privacy accepted' : 'Consent needed'}
          </Badge>
          <Badge tone="neutral">{user?.isActive ? 'Active' : 'Inactive'}</Badge>
        </div>
      </Card>

      <div className="flex gap-1 overflow-x-auto border-b border-stone-200 pb-0">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`-mb-px shrink-0 border-b-2 px-3 py-2 text-xs transition-colors ${
              tab === item.id
                ? 'border-stone-900 font-medium text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <Card className="p-5">
          <form className="space-y-4" onSubmit={profileForm.handleSubmit((values) => profileMutation.mutate(values))} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="g-name" error={profileForm.formState.errors.name?.message} required>
                <Input id="g-name" {...profileForm.register('name')} />
              </Field>
              <Field label="Phone" htmlFor="g-contact" error={profileForm.formState.errors.contact?.message} required>
                <Input id="g-contact" {...profileForm.register('contact')} />
              </Field>
            </div>
            <Field label="Address" htmlFor="g-address" error={profileForm.formState.errors.address?.message} required>
              <Input id="g-address" {...profileForm.register('address')} />
            </Field>
            <Field
              label="Anything we should know?"
              htmlFor="g-preferences"
              error={profileForm.formState.errors.preferences?.message}
              hint="A firm pillow, a high floor, a late breakfast. Saved to your profile."
            >
              <Textarea id="g-preferences" rows={2} placeholder="High floor if possible. No feathers." {...profileForm.register('preferences')} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" loading={profileMutation.isPending}>
                <Check size={13} /> Save changes
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'security' && (
        <Card className="p-5">
          <form className="space-y-4" onSubmit={passwordForm.handleSubmit((values) => passwordMutation.mutate(values))} noValidate>
            <Field label="Current password" htmlFor="g-current" error={passwordForm.formState.errors.currentPassword?.message} required>
              <Input id="g-current" type="password" autoComplete="current-password" {...passwordForm.register('currentPassword')} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="New password" htmlFor="g-new" error={passwordForm.formState.errors.newPassword?.message} hint="At least 8 characters" required>
                <Input id="g-new" type="password" autoComplete="new-password" {...passwordForm.register('newPassword')} />
              </Field>
              <Field label="Confirm" htmlFor="g-confirm" error={passwordForm.formState.errors.confirmPassword?.message} required>
                <Input id="g-confirm" type="password" autoComplete="new-password" {...passwordForm.register('confirmPassword')} />
              </Field>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-[10px] text-stone-400">
                <KeyRound size={11} /> You will stay signed in on this device.
              </p>
              <Button type="submit" loading={passwordMutation.isPending}>Update password</Button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'notifications' && (
        <Card className="p-5">
          <NotificationPreferences />
        </Card>
      )}

      {tab === 'privacy' && (
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-sm font-semibold text-stone-900">Privacy consent</h2>
                <p className="mt-0.5 text-[11px] leading-5 text-stone-500">
                  Version {consentQuery.data?.version || 'v1.0'} · accepted {consent?.acceptedAt ? formatDate(consent.acceptedAt) : 'not yet'}
                </p>
              </div>
              <Badge tone={consentActive ? 'success' : 'warning'} dot>{consentActive ? 'Active' : 'Needed'}</Badge>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-stone-200 p-3.5">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck size={15} className="mt-0.5 text-pine-500" />
                  <div>
                    <p className="text-xs font-medium text-stone-800">Storing your details to run your stay</p>
                    <p className="mt-0.5 text-[11px] leading-5 text-stone-500">
                      Name, contact, address, bookings and invoices. Encrypted at rest. Required to hold a room.
                    </p>
                  </div>
                </div>
              </div>

              <Toggle
                checked={marketing}
                onChange={setMarketing}
                label="Seasonal offers"
                description="Twice a year, at most. Separate from the consent above."
              />

              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] leading-4 text-stone-400">
                  To withdraw consent entirely, delete your account below — it anonymises everything.
                </p>
                <Button size="sm" onClick={() => consentMutation.mutate()} loading={consentMutation.isPending}>
                  {consentActive ? 'Save choices' : 'Accept & save'}
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-sm font-semibold text-stone-900">Your data</h2>
            <p className="mt-1 text-[11px] leading-5 text-stone-500">
              Download everything we hold — profile, bookings, invoices, requests and notifications — as JSON.
            </p>
            <Button variant="outline" size="sm" className="mt-3" onClick={onExport}>
              <Download size={13} /> Export my data
            </Button>
          </Card>

          <Card className="border-red-200 p-5">
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-red-700">
              <AlertTriangle size={14} /> Delete my account
            </h2>
            <p className="mt-1 text-[11px] leading-5 text-stone-500">
              Your profile is anonymised, bookings keep only what accounting requires, and you are signed out
              everywhere. This cannot be undone.
            </p>
            <Button variant="danger-soft" size="sm" className="mt-3" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={13} /> Delete my account
            </Button>
          </Card>
        </div>
      )}

      <Modal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeleteText('')
          setDeleteError('')
        }}
        size="sm"
        title="Delete your account?"
        description="This anonymises your profile immediately. Invoices are retained for accounting, without your identity."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Keep my account</Button>
            <Button
              variant="danger"
              disabled={deleteText !== 'DELETE'}
              loading={deleteMutation.isPending}
              onClick={() => {
                setDeleteError('')
                deleteMutation.mutate()
              }}
            >
              Delete permanently
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {deleteError && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{deleteError}</p>}
          <Field label="Type DELETE to confirm" htmlFor="delete-confirm" required>
            <Input
              id="delete-confirm"
              value={deleteText}
              onChange={(event) => setDeleteText(event.target.value)}
              placeholder="DELETE"
              className="font-mono"
            />
          </Field>
          <Field label="Reason" htmlFor="delete-reason" hint="Optional — it helps us understand, nothing more.">
            <Input id="delete-reason" value={deleteReason} onChange={(event) => setDeleteReason(event.target.value)} placeholder="Moving on" />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
