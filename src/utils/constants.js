export const ROLES = ['admin', 'manager', 'receptionist', 'housekeeping', 'guest']

export const ROLE_LABEL = {
  admin: 'Administrator',
  manager: 'Manager',
  receptionist: 'Receptionist',
  housekeeping: 'Housekeeping',
  guest: 'Guest',
}

export const STAFF_ROLES = ['admin', 'manager', 'receptionist', 'housekeeping']

const unsplash = (id, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`

export const IMAGES = {
  hero: unsplash('photo-1542314831-068cd1dbfeeb', 2000),
  lobby: unsplash('photo-1590381105924-c72589b9ef3f', 1800),
  pool: unsplash('photo-1551882547-ff40c63fe5fa', 1600),
  terrace: unsplash('photo-1520250497591-112f2f40a3f4', 1600),
  breakfast: unsplash('photo-1533089860892-a7c6f0a88666', 1200),
  desk: unsplash('photo-1571896349842-33c89424de2d', 1600),
}

export const ROOM_TYPES = {
  single: {
    label: 'Single',
    blurb: 'A quiet room with a queen bed, writing desk and a window over the courtyard.',
    photos: [
      unsplash('photo-1631049307264-da0ec9d70304'),
      unsplash('photo-1590490360182-c33d57733427'),
      unsplash('photo-1566665797739-1674de7a421a'),
    ],
    amenities: ['Queen bed', 'Wi-Fi', 'Desk', 'Rain shower'],
  },
  double: {
    label: 'Double',
    blurb: 'Two beds, blackout curtains and enough space to spread out after a long day.',
    photos: [
      unsplash('photo-1611892440504-42a792e24d32'),
      unsplash('photo-1590490360182-c33d57733427'),
      unsplash('photo-1566665797739-1674de7a421a'),
    ],
    amenities: ['Two double beds', 'Wi-Fi', 'Smart TV', 'Coffee kit'],
  },
  suite: {
    label: 'Suite',
    blurb: 'A separate sitting room, deep soaking tub and corner windows facing the garden.',
    photos: [
      unsplash('photo-1578683010236-d716f9a3f461'),
      unsplash('photo-1582719478250-c89cae4dc85b'),
      unsplash('photo-1618773928121-c32242e63f39'),
    ],
    amenities: ['King bed', 'Lounge', 'Soaking tub', 'Nespresso'],
  },
  deluxe: {
    label: 'Deluxe',
    blurb: 'Our most requested room — high floor, balcony and a very good bed.',
    photos: [
      unsplash('photo-1618773928121-c32242e63f39'),
      unsplash('photo-1615874959474-d609969a20ed'),
      unsplash('photo-1590490360182-c33d57733427'),
    ],
    amenities: ['King bed', 'Balcony', 'Wi-Fi', 'Minibar'],
  },
  family: {
    label: 'Family',
    blurb: 'Two connected bedrooms, a sofa bed and a table big enough for breakfast.',
    photos: [
      unsplash('photo-1522708323590-d24dbb6b0267'),
      unsplash('photo-1505693416388-ac5ce068fe85'),
      unsplash('photo-1595576508898-0ad5c879a061'),
    ],
    amenities: ['2 bedrooms', 'Sofa bed', 'Kitchenette', 'Wi-Fi'],
  },
}

export const roomPhoto = (room, index = 0) => {
  const set = ROOM_TYPES[room?.type]?.photos || ROOM_TYPES.double.photos
  return set[index % set.length]
}

export const BOOKING_STATUS = {
  reserved: { label: 'Reserved', tone: 'info' },
  checked_in: { label: 'Checked in', tone: 'success' },
  checked_out: { label: 'Checked out', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
}

export const ROOM_STATUS = {
  available: { label: 'Available', tone: 'success' },
  occupied: { label: 'Occupied', tone: 'accent' },
  reserved: { label: 'Reserved', tone: 'info' },
  cleaning: { label: 'Cleaning', tone: 'warning' },
  maintenance: { label: 'Maintenance', tone: 'danger' },
}

export const PAYMENT_STATUS = {
  pending: { label: 'Pending', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  partial: { label: 'Part paid', tone: 'info' },
  refunded: { label: 'Refunded', tone: 'neutral' },
}

export const INVOICE_STATUS = {
  unpaid: { label: 'Unpaid', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  partially_paid: { label: 'Part paid', tone: 'info' },
  refunded: { label: 'Refunded', tone: 'neutral' },
}

export const TASK_STATUS = {
  pending: { label: 'Pending', tone: 'warning' },
  in_progress: { label: 'In progress', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
}

export const MAINTENANCE_STATUS = {
  pending: { label: 'Pending', tone: 'warning' },
  in_progress: { label: 'In progress', tone: 'info' },
  resolved: { label: 'Resolved', tone: 'success' },
  closed: { label: 'Closed', tone: 'neutral' },
}

export const SERVICE_STATUS = {
  pending: { label: 'Pending', tone: 'warning' },
  in_progress: { label: 'In progress', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export const PRIORITY = {
  low: { label: 'Low', tone: 'neutral' },
  medium: { label: 'Medium', tone: 'info' },
  high: { label: 'High', tone: 'warning' },
  urgent: { label: 'Urgent', tone: 'danger' },
}

export const SERVICE_TYPES = {
  room_service: { label: 'Room service', hint: 'Food, drinks, anything from the kitchen' },
  wake_up_call: { label: 'Wake-up call', hint: 'A knock or a ring, whichever you prefer' },
  transportation: { label: 'Transportation', hint: 'Airport runs and town cars' },
  laundry: { label: 'Laundry', hint: 'Same-day pressing and wash' },
  other: { label: 'Something else', hint: 'Tell the desk what you need' },
}

export const FEEDBACK_CATEGORIES = {
  overall: 'Overall stay',
  service: 'Service',
  cleanliness: 'Cleanliness',
  room: 'The room',
  food: 'Food & drink',
  staff: 'The team',
}

export const TASK_TYPES = {
  cleaning: 'Cleaning',
  laundry: 'Laundry',
  inspection: 'Inspection',
  turnover: 'Turnover',
  other: 'Other',
}

export const PAYMENT_METHODS = {
  cash: 'Cash',
  card: 'Card',
  online: 'Online',
  bank_transfer: 'Bank transfer',
}

export const CHARGE_TYPES = {
  room: 'Room',
  food: 'Food',
  laundry: 'Laundry',
  service: 'Service',
  other: 'Other',
}

export const PERMISSION_LABELS = {
  manage_users: 'Manage users',
  manage_roles: 'Manage roles',
  manage_rooms: 'Manage rooms',
  view_rooms: 'View rooms',
  manage_bookings: 'Manage bookings',
  view_all_bookings: 'View all bookings',
  manage_invoices: 'Manage invoices',
  view_all_invoices: 'View all invoices',
  manage_housekeeping: 'Manage housekeeping',
  view_housekeeping: 'View housekeeping',
  manage_maintenance: 'Manage maintenance',
  view_all_maintenance: 'View all maintenance',
  manage_settings: 'Manage settings',
  view_reports: 'View reports',
  manage_notifications: 'Manage notifications',
  view_audit_logs: 'View audit logs',
  submit_feedback: 'Submit feedback',
  manage_service_requests: 'Manage service requests',
  view_own_data: 'View own data',
  delete_own_data: 'Delete own data',
  run_backup: 'Run backup',
}

export const statusMeta = (map, key) => map[key] || { label: key || '—', tone: 'neutral' }
