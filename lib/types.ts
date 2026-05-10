// Database Types for BarberFlow SaaS

export type UserRole = 'SAAS_ADMIN' | 'OWNER' | 'BARBER' | 'CLIENT'

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show'

export type PaymentStatus = 'unpaid' | 'partial' | 'paid'

export type PaymentMethod = 'stripe' | 'mercadopago' | 'cash' | null

export interface Tenant {
  id: string
  slug: string
  name: string
  logo_url: string | null
  banner_url: string | null
  primary_color: string
  secondary_color: string
  currency: string
  simultaneous_slots: number
  allow_pay_at_location: boolean
  created_at: string
}

export interface User {
  id: string
  email: string
  phone: string | null
  full_name: string | null
  role: UserRole
  tenant_id: string | null
  created_at: string
}

export interface BarberProfile {
  id: string
  user_id: string
  tenant_id: string
  bio: string | null
  photo_url: string | null
  average_rating: number
  total_reviews: number
  is_active: boolean
  created_at: string
  // Joined fields
  user?: User
}

export interface Service {
  id: string
  tenant_id: string
  name: string
  description: string | null
  price: number
  duration_minutes: number
  is_active: boolean
  created_at: string
}

export interface BarberService {
  id: string
  barber_id: string
  service_id: string
  commission_percent: number
  // Joined fields
  service?: Service
}

export interface WorkingHours {
  id: string
  barber_id: string
  day_of_week: number // 0 = Sunday, 6 = Saturday
  start_time: string // HH:mm:ss
  end_time: string
  is_active: boolean
}

export interface Appointment {
  id: string
  tenant_id: string
  barber_id: string
  client_id: string | null
  client_name: string
  client_phone: string
  appointment_date: string // YYYY-MM-DD
  start_time: string // HH:mm:ss
  end_time: string
  total_price: number
  status: AppointmentStatus
  payment_status: PaymentStatus
  payment_method: PaymentMethod
  transaction_id: string | null
  notes: string | null
  created_at: string
  // Joined fields
  barber?: BarberProfile
  services?: AppointmentService[]
}

export interface AppointmentService {
  id: string
  appointment_id: string
  service_id: string
  price_at_booking: number
  commission_percent_at_booking: number
  // Joined fields
  service?: Service
}

export interface Review {
  id: string
  appointment_id: string
  barber_id: string
  client_id: string | null
  rating: number
  comment: string | null
  created_at: string
}

export interface Transaction {
  id: string
  tenant_id: string
  appointment_id: string | null
  type: 'income' | 'expense'
  amount: number
  description: string | null
  category: string | null
  created_by: string | null
  created_at: string
}

export interface CommissionPayout {
  id: string
  tenant_id: string
  barber_id: string
  period_start: string
  period_end: string
  total_services: number
  total_commission: number
  status: 'pending' | 'paid'
  paid_at: string | null
  created_at: string
}

export interface Blacklist {
  id: string
  tenant_id: string
  phone: string
  reason: string | null
  no_show_count: number
  created_at: string
}

// Booking Flow Types
export interface TimeSlot {
  time: string // HH:mm
  available: boolean
  barber_id: string
}

export interface BookingState {
  step: 1 | 2 | 3 | 4
  tenant: Tenant | null
  selectedBarber: BarberProfile | null
  selectedServices: Service[]
  selectedDate: Date | null
  selectedTime: string | null
  clientName: string
  clientPhone: string
  notes: string
}

// Dashboard Types
export interface DashboardStats {
  todayAppointments: number
  pendingAppointments: number
  completedToday: number
  todayRevenue: number
}

export interface BarberStats {
  totalServices: number
  totalRevenue: number
  totalCommission: number
  averageRating: number
}
