import { z } from 'zod'

const name = z.string().trim().min(3, 'At least 3 characters').max(50, 'Keep it under 50 characters')
const email = z.string().trim().min(1, 'Email is required').email('That email does not look right')
const contact = z
  .string()
  .trim()
  .min(10, 'Include the country code — at least 10 digits')
  .max(20, 'That is too long for a phone number')
const address = z.string().trim().min(5, 'A little more detail, please').max(200, 'Keep it under 200 characters')
const password = z.string().min(8, 'At least 8 characters').max(100, 'Keep it under 100 characters')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})

export const registerSchema = z
  .object({
    name,
    email,
    contact,
    address,
    password,
    confirmPassword: z.string(),
    acceptPrivacyPolicy: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the privacy policy to continue' }),
    }),
    acceptMarketing: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const forgotSchema = z.object({ email })

export const resetSchema = z
  .object({
    token: z.string().trim().min(10, 'Paste the reset token from your email'),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const profileSchema = z.object({
  name,
  contact,
  address,
  preferences: z.string().trim().max(500, 'Keep it under 500 characters').optional().or(z.literal('')),
})

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const staffSchema = z.object({
  name,
  email,
  contact,
  address,
  password,
  role: z.enum(['admin', 'manager', 'receptionist', 'housekeeping', 'guest']),
})

export const roomSchema = z.object({
  roomNumber: z.string().trim().min(1, 'Room number is required'),
  type: z.enum(['single', 'double', 'suite', 'deluxe', 'family']),
  floor: z.coerce.number().int().min(0, 'Floor cannot be negative'),
  capacity: z.coerce.number().int().min(1, 'At least one guest'),
  pricePerNight: z.coerce.number().min(0, 'Price cannot be negative'),
  description: z.string().trim().max(400, 'Keep it under 400 characters').optional().or(z.literal('')),
  amenities: z.string().optional().or(z.literal('')),
  status: z.enum(['available', 'occupied', 'cleaning', 'maintenance', 'reserved']).optional(),
})

export const bookingSchema = z
  .object({
    guest: z.string().min(1, 'Choose a guest'),
    room: z.string().min(1, 'Choose a room'),
    checkInDate: z.string().min(1, 'Pick a check-in date'),
    checkOutDate: z.string().min(1, 'Pick a check-out date'),
    guestsCount: z.coerce.number().int().min(1, 'At least one guest'),
    specialRequests: z.string().max(500, 'Keep it under 500 characters').optional().or(z.literal('')),
  })
  .refine((data) => new Date(data.checkOutDate) > new Date(data.checkInDate), {
    path: ['checkOutDate'],
    message: 'Check-out must be after check-in',
  })

export const serviceRequestSchema = z.object({
  serviceType: z.enum(['room_service', 'wake_up_call', 'transportation', 'laundry', 'other']),
  details: z.string().trim().min(3, 'A few words about what you need').max(500, 'Keep it under 500 characters'),
  requestedFor: z.string().optional().or(z.literal('')),
})

export const feedbackSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Pick a rating').max(5),
  category: z.enum(['service', 'cleanliness', 'room', 'food', 'staff', 'overall']),
  comment: z.string().trim().max(1000, 'Keep it under 1000 characters').optional().or(z.literal('')),
  booking: z.string().optional().or(z.literal('')),
})

export const maintenanceSchema = z.object({
  room: z.string().min(1, 'Choose a room'),
  issue: z.string().trim().min(3, 'Describe the issue in a few words').max(200, 'Keep it under 200 characters'),
  description: z.string().trim().max(500, 'Keep it under 500 characters').optional().or(z.literal('')),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
})

export const housekeepingSchema = z.object({
  room: z.string().min(1, 'Choose a room'),
  taskType: z.enum(['cleaning', 'laundry', 'inspection', 'turnover', 'other']),
  priority: z.enum(['low', 'medium', 'high']),
  notes: z.string().trim().max(500, 'Keep it under 500 characters').optional().or(z.literal('')),
  scheduledAt: z.string().optional().or(z.literal('')),
})
