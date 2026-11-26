import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Copy, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { forgotSchema } from '../../utils/validation'
import { authApi } from '../../api/endpoints'
import { getErrorMessage } from '../../utils/cn'
import { Field, Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } })

  const mutation = useMutation({ mutationFn: authApi.forgotPassword })

  const onSubmit = async (values) => {
    setError('')
    try {
      const data = await mutation.mutateAsync(values)
      setResult(data)
    } catch (err) {
      setError(getErrorMessage(err, 'We could not send that reset link.'))
    }
  }

  if (result) {
    return (
      <div>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-50 text-pine-700">
          <MailCheck size={19} />
        </span>
        <h1 className="mt-4 font-display text-[24px] font-semibold tracking-[-0.01em] text-stone-900">
          Check your inbox
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">{result.message}</p>
        <p className="mt-2 text-xs text-stone-400">
          The link expires in {result.expiresInMinutes || 30} minutes.
          {result.emailDelivered === false && ' Mail delivery is not configured on this server, so use the token below.'}
        </p>

        {result.resetToken && (
          <div className="mt-6 rounded-xl border border-sand-200 bg-sand-50 p-4">
            <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              Development token
            </p>
            <div className="mt-2 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-md border border-sand-200 bg-white px-2.5 py-2 font-mono text-[11px] text-stone-700">
                {result.resetToken}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(result.resetToken)
                  toast.success('Token copied')
                }}
                aria-label="Copy reset token"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-sand-200 bg-white text-stone-500 hover:text-stone-800"
              >
                <Copy size={14} />
              </button>
            </div>
            <Button
              className="mt-3 w-full"
              onClick={() => navigate(`/reset-password?token=${result.resetToken}`)}
            >
              Continue to reset password
              <ArrowRight size={15} />
            </Button>
          </div>
        )}

        <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900">
          <ArrowLeft size={13} /> Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div>
      <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-clay-600">Password help</p>
      <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-stone-900">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm leading-6 text-stone-500">
        Enter the email on your account. If it exists, we will send a link that works once, for 30 minutes.
      </p>

      {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700" role="alert">{error}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Email address" htmlFor="email" error={errors.email?.message} required>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" invalid={Boolean(errors.email)} {...register('email')} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}>
          Send reset link
          <ArrowRight size={15} />
        </Button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900">
        <ArrowLeft size={13} /> Back to sign in
      </Link>
    </div>
  )
}
