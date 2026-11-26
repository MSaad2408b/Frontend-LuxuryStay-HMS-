import { api, unwrap } from './client'

const clean = (params = {}) =>
  Object.entries(params).reduce((acc, [key, value]) => {
    if (value !== undefined && value !== null && value !== '') acc[key] = value
    return acc
  }, {})

/* ── Auth ─────────────────────────────────────────────────────── */
export const authApi = {
  login: (body) => unwrap(api.post('/api/auth/login', body)),
  register: (body) => unwrap(api.post('/api/auth/register', body)),
  me: () => unwrap(api.get('/api/auth/me')),
  updateProfile: (body) => unwrap(api.put('/api/auth/profile', body)),
  changePassword: (body) => unwrap(api.put('/api/auth/change-password', body)),
  forgotPassword: (body) => unwrap(api.post('/api/auth/forgot-password', body)),
  resetPassword: (body) => unwrap(api.post('/api/auth/reset-password', body)),
  logout: (refreshToken) => unwrap(api.post('/api/auth/logout', { refreshToken })),
}

/* ── Users ────────────────────────────────────────────────────── */
export const usersApi = {
  list: (params) => unwrap(api.get('/api/users', { params: clean(params) })),
  guests: (params) => unwrap(api.get('/api/users/guests', { params: clean(params) })),
  get: (id) => unwrap(api.get(`/api/users/${id}`)),
  create: (body) => unwrap(api.post('/api/users', body)),
  update: (id, body) => unwrap(api.put(`/api/users/${id}`, body)),
  updatePermissions: (id, permissions) => unwrap(api.put(`/api/users/${id}/permissions`, { permissions })),
  deactivate: (id) => unwrap(api.patch(`/api/users/${id}/deactivate`)),
  activate: (id) => unwrap(api.patch(`/api/users/${id}/activate`)),
}

/* ── Rooms ────────────────────────────────────────────────────── */
export const roomsApi = {
  list: (params) => unwrap(api.get('/api/rooms', { params: clean(params) })),
  get: (id) => unwrap(api.get(`/api/rooms/${id}`)),
  stats: () => unwrap(api.get('/api/rooms/stats')),
  create: (body) => unwrap(api.post('/api/rooms', body)),
  update: (id, body) => unwrap(api.put(`/api/rooms/${id}`, body)),
  setStatus: (id, status) => unwrap(api.patch(`/api/rooms/${id}/status`, { status })),
  deactivate: (id) => unwrap(api.delete(`/api/rooms/${id}`)),
  availability: (params) => unwrap(api.get('/api/rooms/availability/search', { params: clean(params) })),
}

/* ── Bookings ─────────────────────────────────────────────────── */
export const bookingsApi = {
  list: (params) => unwrap(api.get('/api/bookings', { params: clean(params) })),
  get: (id) => unwrap(api.get(`/api/bookings/${id}`)),
  create: (body) => unwrap(api.post('/api/bookings', body)),
  update: (id, body) => unwrap(api.put(`/api/bookings/${id}`, body)),
  cancel: (id, reason) => unwrap(api.patch(`/api/bookings/${id}/cancel`, { reason })),
  checkIn: (id) => unwrap(api.patch(`/api/bookings/${id}/check-in`)),
  checkOut: (id) => unwrap(api.patch(`/api/bookings/${id}/check-out`)),
}

/* ── Invoices ─────────────────────────────────────────────────── */
export const invoicesApi = {
  list: (params) => unwrap(api.get('/api/invoices', { params: clean(params) })),
  get: (id) => unwrap(api.get(`/api/invoices/${id}`)),
  create: (body) => unwrap(api.post('/api/invoices', body)),
  addCharge: (id, body) => unwrap(api.post(`/api/invoices/${id}/charges`, body)),
  setPayment: (id, body) => unwrap(api.patch(`/api/invoices/${id}/payment`, body)),
  print: (id) => api.get(`/api/invoices/${id}/print`, { responseType: 'text' }).then((r) => r.data),
  sendEmail: (id, email) => unwrap(api.post(`/api/invoices/${id}/send-email`, email ? { email } : {})),
}

/* ── Operations ───────────────────────────────────────────────── */
export const housekeepingApi = {
  list: (params) => unwrap(api.get('/api/housekeeping', { params: clean(params) })),
  create: (body) => unwrap(api.post('/api/housekeeping', body)),
  update: (id, body) => unwrap(api.put(`/api/housekeeping/${id}`, body)),
}

export const maintenanceApi = {
  list: (params) => unwrap(api.get('/api/maintenance', { params: clean(params) })),
  create: (body) => unwrap(api.post('/api/maintenance', body)),
  update: (id, body) => unwrap(api.put(`/api/maintenance/${id}`, body)),
}

export const serviceApi = {
  list: (params) => unwrap(api.get('/api/service-requests', { params: clean(params) })),
  create: (body) => unwrap(api.post('/api/service-requests', body)),
  update: (id, body) => unwrap(api.put(`/api/service-requests/${id}`, body)),
}

export const feedbackApi = {
  list: (params) => unwrap(api.get('/api/feedback', { params: clean(params) })),
  create: (body) => unwrap(api.post('/api/feedback', body)),
  reply: (id, adminReply) => unwrap(api.patch(`/api/feedback/${id}/reply`, { adminReply })),
}

/* ── Reporting ────────────────────────────────────────────────── */
export const reportsApi = {
  dashboard: (params) => unwrap(api.get('/api/reports/dashboard', { params: clean(params) })),
  revenue: (params) => unwrap(api.get('/api/reports/revenue', { params: clean(params) })),
  revenueByService: (params) => unwrap(api.get('/api/reports/revenue/by-service', { params: clean(params) })),
  occupancy: () => unwrap(api.get('/api/reports/occupancy')),
  occupancyByType: (params) => unwrap(api.get('/api/reports/occupancy/by-type', { params: clean(params) })),
  feedback: (params) => unwrap(api.get('/api/reports/feedback', { params: clean(params) })),
  forecast: (months = 6) => unwrap(api.get('/api/reports/analytics/forecast', { params: { months } })),
  pricing: () => unwrap(api.get('/api/reports/analytics/pricing')),
  custom: (params) => unwrap(api.get('/api/reports/custom', { params: clean(params) })),
  exportCsv: (path, params) =>
    api.get(`/api/reports/${path}`, { params: clean(params), responseType: 'blob' }).then((r) => r.data),
}

/* ── System ───────────────────────────────────────────────────── */
export const settingsApi = {
  list: () => unwrap(api.get('/api/settings')),
  upsert: (body) => unwrap(api.put('/api/settings', body)),
  remove: (id) => unwrap(api.delete(`/api/settings/${id}`)),
}

export const notificationsApi = {
  list: () => unwrap(api.get('/api/notifications')),
  markRead: (id) => unwrap(api.patch(`/api/notifications/${id}/read`)),
  markAllRead: () => unwrap(api.patch('/api/notifications/read-all')),
  create: (body) => unwrap(api.post('/api/notifications', body)),
  remove: (id) => unwrap(api.delete(`/api/notifications/${id}`)),
  preferences: () => unwrap(api.get('/api/notifications/preferences')),
  updatePreferences: (body) => unwrap(api.put('/api/notifications/preferences', body)),
}

export const auditApi = {
  list: (params) => unwrap(api.get('/api/audit-logs', { params: clean(params) })),
}

export const privacyApi = {
  consent: () => unwrap(api.get('/api/privacy/consent')),
  updateConsent: (body) => unwrap(api.put('/api/privacy/consent', body)),
  exportData: () => unwrap(api.get('/api/privacy/export')),
  deleteMe: (body) => unwrap(api.delete('/api/privacy/me', { data: body })),
}

export const adminApi = {
  overview: () => unwrap(api.get('/api/admin/overview')),
  metrics: () => unwrap(api.get('/api/admin/metrics')),
  backup: () => unwrap(api.post('/api/admin/backup')),
  health: () => unwrap(api.get('/api/health')),
}
