import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { resetSchema } from '../../utils/validation'
import { authApi } from '../../api/endpoints'
import { getErrorMessage } from '../../utils/cn'
import { Field, Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: params.get('token') || '', newPassword: '', confirmPassword: '' },
  })

  const mutation = useMutation({ mutationFn: authApi.resetPassword })

  const onSubmit = async (values) => {
    setError('')
    try {
      await mutation.mutateAsync({ token: values.token.trim(), newPassword: values.newPassword })
      toast.success('Password updated. Sign in with the new one.')
      navigate('/login', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'That token is invalid or has expired.'))
    }
  }

  return (
    <div>
      <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-clay-600">Almost there</p>
      <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-stone-900">
        Choose a new password
      </h1>
      <p className="mt-1.5 text-sm leading-6 text-stone-500">
        Paste the token from your email and pick something you have not used here before.
      </p>

      {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700" role="alert">{error}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <Field label="Reset token" htmlFor="token" error={errors.token?.message} required>
          <Input id="token" placeholder="Paste the token" className="font-mono text-xs" invalid={Boolean(errors.token)} {...register('token')} />
        </Field>
        <Field label="New password" htmlFor="newPassword" error={errors.newPassword?.message} hint="At least 8 characters" required>
          <Input id="newPassword" type="password" autoComplete="new-password" invalid={Boolean(errors.newPassword)} {...register('newPassword')} />
        </Field>
        <Field label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword?.message} required>
          <Input id="confirmPassword" type="password" autoComplete="new-password" invalid={Boolean(errors.confirmPassword)} {...register('confirmPassword')} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting || mutation.isPending}>
          Set new password
          <ArrowRight size={15} />
        </Button>
      </form>

      <Link to="/login" className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900">
        <ArrowLeft size={13} /> Back to sign in
      </Link>
    </div>
  )
}
