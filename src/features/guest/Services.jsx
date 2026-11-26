import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ConciergeBell, Lock, Send } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Field, Input, Select, Textarea } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useAuth } from '../../hooks/useAuth'
import { serviceApi } from '../../api/endpoints'
import { SERVICE_STATUS, SERVICE_TYPES } from '../../utils/constants'
import { serviceRequestSchema } from '../../utils/validation'
import { formatDateTime, relativeTime } from '../../utils/format'
import { getErrorMessage } from '../../utils/cn'

export default function GuestServices() {
  useDocumentTitle('Room service')
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [error, setError] = useState('')

  const consented = Boolean(user?.privacyConsent?.privacyPolicy)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: { serviceType: 'room_service', details: '', requestedFor: '' },
  })

  const selectedType = watch('serviceType')

  const { data, isLoading } = useQuery({ queryKey: ['service-requests'], queryFn: () => serviceApi.list() })
  const requests = data?.requests || []

  const mutation = useMutation({
    mutationFn: (values) =>
      serviceApi.create({
        serviceType: values.serviceType,
        details: values.details,
        requestedFor: values.requestedFor ? new Date(values.requestedFor).toISOString() : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-requests'] })
      toast.success('Sent. The front desk has it.')
      reset({ serviceType: 'room_service', details: '', requestedFor: '' })
      setError('')
    },
    onError: (err) => setError(getErrorMessage(err, 'Could not send that request')),
  })

  return (
    <div className="space-y-6">
      <header className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">At your service</p>
        <h1 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.02em] text-stone-900">Ask the front desk</h1>
        <p className="mt-1.5 text-sm leading-6 text-stone-500">
          A pot of coffee, a car at six, an extra pillow. Write it here and someone will pick it up.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Card className="p-5">
          {!consented ? (
            <div className="py-8 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-sand-100 text-clay-600">
                <Lock size={17} />
              </span>
              <p className="mt-3 font-display text-sm font-semibold text-stone-900">One small thing first</p>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-stone-500">
                We need your privacy consent before sending requests to the team.
              </p>
              <Link
                to="/stay/profile?tab=privacy"
                className="mt-4 inline-flex h-9 items-center rounded-lg bg-stone-900 px-4 text-xs font-medium text-white hover:bg-stone-800"
              >
                Review privacy choices
              </Link>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={handleSubmit((values) => {
                setError('')
                mutation.mutate(values)
              })}
              noValidate
            >
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

              <Field label="What do you need?" htmlFor="serviceType" error={errors.serviceType?.message} required>
                <Select id="serviceType" {...register('serviceType')}>
                  {Object.entries(SERVICE_TYPES).map(([value, meta]) => (
                    <option key={value} value={value}>{meta.label}</option>
                  ))}
                </Select>
              </Field>
              <p className="-mt-2 text-[11px] text-stone-400">{SERVICE_TYPES[selectedType]?.hint}</p>

              <Field label="Details" htmlFor="details" error={errors.details?.message} hint="Be specific — it saves a phone call." required>
                <Textarea id="details" rows={4} placeholder="Two flat whites and the fruit plate, please." {...register('details')} />
              </Field>

              <Field label="When" htmlFor="requestedFor" error={errors.requestedFor?.message} hint="Leave blank for as soon as possible.">
                <Input id="requestedFor" type="datetime-local" {...register('requestedFor')} />
              </Field>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[10px] text-stone-400">The desk sees this instantly. Dial 0 for anything urgent.</p>
                <Button type="submit" loading={mutation.isPending}>
                  <Send size={14} /> Send request
                </Button>
              </div>
            </form>
          )}
        </Card>

        <div>
          <h2 className="mb-2 font-display text-sm font-semibold text-stone-900">Your requests</h2>
          <Card className="overflow-hidden">
            {isLoading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : requests.length === 0 ? (
              <EmptyState art="chat" title="Nothing requested yet" description="Your requests and their status will show here." compact />
            ) : (
              <ul className="divide-y divide-stone-100">
                {requests.map((request) => (
                  <li key={request._id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-stone-800">{SERVICE_TYPES[request.serviceType]?.label || request.serviceType}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-stone-500">{request.details}</p>
                        <p className="mt-1 text-[10px] text-stone-400">
                          {relativeTime(request.createdAt)}
                          {request.requestedFor ? ` · for ${formatDateTime(request.requestedFor)}` : ''}
                        </p>
                      </div>
                      <StatusBadge map={SERVICE_STATUS} value={request.status} />
                    </div>
                    {Number(request.cost) > 0 && (
                      <div className="mt-1.5">
                        <Badge tone={request.billed ? 'success' : 'warning'}>
                          {request.billed ? 'Billed to your room' : 'Will be billed'}
                        </Badge>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <p className="mt-3 flex items-center gap-1.5 text-[10px] text-stone-400">
            <ConciergeBell size={11} /> Requests are handled in the order they arrive.
          </p>
        </div>
      </div>
    </div>
  )
}
