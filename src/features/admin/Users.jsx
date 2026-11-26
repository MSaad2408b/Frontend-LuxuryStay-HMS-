import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Ban, CheckCircle2, KeyRound, MoreHorizontal, Pencil, ShieldCheck, UserPlus, Users as UsersIcon } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { DataTable } from '../../components/ui/DataTable'
import { Dropdown } from '../../components/ui/Dropdown'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select } from '../../components/ui/Input'
import { confirm } from '../../components/ui/confirm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { usersApi } from '../../api/endpoints'
import { PERMISSION_LABELS, ROLE_LABEL, ROLES } from '../../utils/constants'
import { staffSchema } from '../../utils/validation'
import { fieldErrors, getErrorMessage } from '../../utils/cn'
import { formatDate } from '../../utils/format'

const ROLE_TONE = {
  admin: 'accent',
  manager: 'info',
  receptionist: 'success',
  housekeeping: 'warning',
  guest: 'neutral',
}

const editSchema = z.object({
  name: z.string().trim().min(3, 'At least 3 characters').max(50),
  email: z.string().trim().email('That email does not look right'),
  contact: z.string().trim().min(10, 'Include the country code').max(20),
  address: z.string().trim().min(5, 'A little more detail').max(200),
  role: z.enum(['admin', 'manager', 'receptionist', 'housekeeping', 'guest']),
})

function CreateStaffModal({ open, onClose }) {
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      name: '',
      email: '',
      contact: '',
      address: '',
      password: '',
      role: 'receptionist',
    },
  })

  const mutation = useMutation({
    mutationFn: usersApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success(`${data.user.name} can now sign in as ${ROLE_LABEL[data.user.role]}`)
      reset()
      onClose()
    },
    onError: (error) => setServerError(getErrorMessage(error, 'Could not create that account.')),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a staff account"
      description="They will sign in with this email and password. Passwords are hashed, never shown again."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-staff" variant="accent" loading={mutation.isPending}>
            Create account
          </Button>
        </>
      }
    >
      <form
        id="create-staff"
        className="space-y-4"
        onSubmit={handleSubmit((values) => {
          setServerError('')
          mutation.mutate(values)
        })}
        noValidate
      >
        {serverError && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{serverError}</p>}

        <Field label="Full name" htmlFor="staff-name" error={errors.name?.message} required>
          <Input id="staff-name" placeholder="Nadia Haddad" {...register('name')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="staff-email" error={errors.email?.message} required>
            <Input id="staff-email" type="email" placeholder="nadia@luxurystay.example" {...register('email')} />
          </Field>
          <Field label="Phone" htmlFor="staff-contact" error={errors.contact?.message} required>
            <Input id="staff-contact" placeholder="+1 415 555 0199" {...register('contact')} />
          </Field>
        </div>
        <Field label="Address" htmlFor="staff-address" error={errors.address?.message} required>
          <Input id="staff-address" placeholder="Street, city, country" {...register('address')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Temporary password" htmlFor="staff-password" error={errors.password?.message} hint="At least 8 characters" required>
            <Input id="staff-password" type="text" placeholder="Hand this over securely" {...register('password')} />
          </Field>
          <Field label="Role" htmlFor="staff-role" error={errors.role?.message} hint="Permissions follow the role" required>
            <Select id="staff-role" {...register('role')}>
              {ROLES.map((role) => (
                <option key={role} value={role}>{ROLE_LABEL[role]}</option>
              ))}
            </Select>
          </Field>
        </div>
      </form>
    </Modal>
  )
}

function EditUserModal({ user, onClose }) {
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editSchema),
    values: user
      ? {
          name: user.name || '',
          email: user.email || '',
          contact: user.contact || '',
          address: user.address || '',
          role: user.role || 'guest',
        }
      : undefined,
  })

  const mutation = useMutation({
    mutationFn: (values) => usersApi.update(user._id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User updated')
      onClose()
    },
    onError: (error) => {
      const fields = fieldErrors(error)
      setServerError(getErrorMessage(error, 'Could not save those changes.'))
      return fields
    },
  })

  return (
    <Modal
      open={Boolean(user)}
      onClose={onClose}
      title="Edit user"
      description="Changing a role resets that person's permissions to the role defaults."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="edit-user" variant="accent" loading={mutation.isPending}>Save changes</Button>
        </>
      }
    >
      <form
        id="edit-user"
        className="space-y-4"
        onSubmit={handleSubmit((values) => {
          setServerError('')
          mutation.mutate(values)
        })}
        noValidate
      >
        {serverError && <p className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{serverError}</p>}
        <Field label="Full name" htmlFor="edit-name" error={errors.name?.message} required>
          <Input id="edit-name" {...register('name')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="edit-email" error={errors.email?.message} required>
            <Input id="edit-email" type="email" {...register('email')} />
          </Field>
          <Field label="Phone" htmlFor="edit-contact" error={errors.contact?.message} required>
            <Input id="edit-contact" {...register('contact')} />
          </Field>
        </div>
        <Field label="Address" htmlFor="edit-address" error={errors.address?.message} required>
          <Input id="edit-address" {...register('address')} />
        </Field>
        <Field label="Role" htmlFor="edit-role" error={errors.role?.message} required>
          <Select id="edit-role" {...register('role')}>
            {ROLES.map((role) => (
              <option key={role} value={role}>{ROLE_LABEL[role]}</option>
            ))}
          </Select>
        </Field>
      </form>
    </Modal>
  )
}

function PermissionsModal({ user, onClose }) {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState(() => new Set(user?.permissions || []))

  const toggle = (permission) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(permission)) next.delete(permission)
      else next.add(permission)
      return next
    })
  }

  const mutation = useMutation({
    mutationFn: () => usersApi.updatePermissions(user._id, [...selected]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success(`Permissions updated for ${user.name}`)
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not update permissions')),
  })

  return (
    <Modal
      open={Boolean(user)}
      onClose={onClose}
      size="lg"
      title={`Permissions · ${user?.name || ''}`}
      description="Fine-grained switches on top of the role. The API checks these on every request."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="accent" onClick={() => mutation.mutate()} loading={mutation.isPending} disabled={selected.size === 0}>
            Save {selected.size} permissions
          </Button>
        </>
      }
    >
      <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {Object.entries(PERMISSION_LABELS).map(([permission, label]) => (
          <label
            key={permission}
            className="flex cursor-pointer items-start gap-2.5 rounded-md px-1.5 py-1.5 text-xs text-[var(--text-soft)] hover:bg-[var(--surface-2)]"
          >
            <input
              type="checkbox"
              checked={selected.has(permission)}
              onChange={() => toggle(permission)}
              className="mt-0.5 h-3.5 w-3.5 rounded-sm accent-[var(--ring)]"
            />
            <span>
              <span className="block text-[var(--text)]">{label}</span>
              <span className="block font-mono text-[10px] text-[var(--muted)]">{permission}</span>
            </span>
          </label>
        ))}
      </div>
      {selected.size === 0 && (
        <p className="mt-3 text-xs text-red-400">At least one permission is required by the API.</p>
      )}
    </Modal>
  )
}

export default function AdminUsers() {
  useDocumentTitle('Users & roles')
  const queryClient = useQueryClient()
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [permissionUser, setPermissionUser] = useState(null)

  const params = {
    role: roleFilter === 'all' ? undefined : roleFilter,
    isActive: statusFilter === 'all' ? undefined : statusFilter === 'active',
  }

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['users', params],
    queryFn: () => usersApi.list(params),
  })

  const users = data?.users || []

  const stats = useMemo(() => {
    const staff = users.filter((user) => user.role !== 'guest')
    return {
      total: users.length,
      guests: users.filter((user) => user.role === 'guest').length,
      staff: staff.length,
      inactive: users.filter((user) => !user.isActive).length,
    }
  }, [users])

  const statusMutation = useMutation({
    mutationFn: ({ id, active }) => (active ? usersApi.activate(id) : usersApi.deactivate(id)),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success(variables.active ? 'Account reactivated' : 'Account deactivated')
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Could not change that account')),
  })

  const onDeactivate = async (user) => {
    const ok = await confirm({
      title: `Deactivate ${user.name}?`,
      description:
        'They will be signed out and cannot sign in again until reactivated. Their bookings, invoices and history stay intact.',
      confirmLabel: 'Deactivate account',
    })
    if (ok) statusMutation.mutate({ id: user._id, active: false })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="System"
        title="Users & roles"
        description="Everyone who can open the console, plus the guest directory. Roles set the default; permissions fine-tune it."
        actions={
          <Button variant="accent" size="sm" onClick={() => setCreateOpen(true)}>
            <UserPlus size={14} />
            Add staff
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total accounts', value: stats.total, icon: UsersIcon },
          { label: 'Guests', value: stats.guests, icon: UsersIcon },
          { label: 'Staff', value: stats.staff, icon: ShieldCheck },
          { label: 'Inactive', value: stats.inactive, icon: Ban },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--surface-3)] text-[var(--muted)]">
              <item.icon size={15} />
            </span>
            <div>
              <p className="text-2xs uppercase tracking-[0.08em] text-[var(--muted)]">{item.label}</p>
              <p className="font-display text-lg font-semibold leading-tight text-[var(--text)] tabular">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <DataTable
        rows={users}
        loading={isLoading}
        searchKeys={['name', 'email']}
        searchPlaceholder="Search name or email…"
        onRowClick={(row) => setEditing(row)}
        toolbar={
          <>
            <Select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="h-8 w-[140px] text-xs" aria-label="Filter by role">
              <option value="all">All roles</option>
              {ROLES.map((role) => (
                <option key={role} value={role}>{ROLE_LABEL[role]}</option>
              ))}
            </Select>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-8 w-[130px] text-xs" aria-label="Filter by status">
              <option value="all">Any status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
            {isError && (
              <button type="button" onClick={() => refetch()} className="text-2xs text-accent underline">
                Retry
              </button>
            )}
          </>
        }
        columns={[
          {
            key: 'name',
            header: 'Person',
            sortable: true,
            render: (row) => (
              <div className="flex items-center gap-2.5">
                <Avatar name={row.name} size={30} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-[var(--text)]">{row.name}</p>
                  <p className="truncate text-[11px] text-[var(--muted)]">{row.email}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'role',
            header: 'Role',
            sortable: true,
            render: (row) => <Badge tone={ROLE_TONE[row.role]}>{ROLE_LABEL[row.role] || row.role}</Badge>,
          },
          {
            key: 'contact',
            header: 'Contact',
            headerClassName: 'hidden xl:table-cell',
            cellClassName: 'hidden xl:table-cell',
            render: (row) => (
              <div className="text-[11px]">
                <p className="text-[var(--text-soft)]">{row.contact || '—'}</p>
                <p className="truncate text-[var(--muted)]">{row.address}</p>
              </div>
            ),
          },
          {
            key: 'isActive',
            header: 'Status',
            sortable: true,
            sortValue: (row) => (row.isActive ? 1 : 0),
            render: (row) => (
              <Badge tone={row.isActive ? 'success' : 'danger'} dot>
                {row.isActive ? 'Active' : 'Inactive'}
              </Badge>
            ),
          },
          {
            key: 'createdAt',
            header: 'Joined',
            sortable: true,
            headerClassName: 'hidden lg:table-cell',
            cellClassName: 'hidden lg:table-cell',
            render: (row) => <span className="whitespace-nowrap text-[11px] text-[var(--muted)]">{formatDate(row.createdAt)}</span>,
          },
          {
            key: 'actions',
            header: '',
            align: 'right',
            render: (row) => (
              <Dropdown
                trigger={
                  <span className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]">
                    <MoreHorizontal size={15} />
                  </span>
                }
                items={[
                  { label: 'Edit details', icon: Pencil, onClick: () => setEditing(row) },
                  { label: 'Edit permissions', icon: KeyRound, onClick: () => setPermissionUser(row) },
                  { separator: true },
                  row.isActive
                    ? { label: 'Deactivate', icon: Ban, danger: true, onClick: () => onDeactivate(row) }
                    : {
                        label: 'Reactivate',
                        icon: CheckCircle2,
                        onClick: () => statusMutation.mutate({ id: row._id, active: true }),
                      },
                ]}
              />
            ),
          },
        ]}
        empty={
          <div className="px-6 py-12 text-center">
            <p className="font-display text-sm font-semibold text-[var(--text)]">No accounts match those filters</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Try “All roles” and “Any status”, or search a different name.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => { setRoleFilter('all'); setStatusFilter('all') }}>
              Clear filters
            </Button>
          </div>
        }
      />

      <CreateStaffModal open={createOpen} onClose={() => setCreateOpen(false)} />
      {editing && <EditUserModal user={editing} onClose={() => setEditing(null)} />}
      {permissionUser && <PermissionsModal user={permissionUser} onClose={() => setPermissionUser(null)} />}
    </div>
  )
}
