// BarberFlow Types - Multi-tenant SaaS for Barbershops (From Erick project)

export type UserRole = 'SAAS_ADMIN' | 'OWNER' | 'BARBER' | 'CLIENT';
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';
export type PaymentMethod = 'stripe' | 'mercadopago' | 'cash';

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  logo?: string;
  banner?: string;
  primaryColor: string;
  secondaryColor: string;
  currency: string;
  simultaneousSlots: number;
  phone?: string;
  address?: string;
  createdAt: Date;
}

export interface User {
  id: string;
  firebaseUid?: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  tenantId?: string;
  createdAt: Date;
}

export interface BarberProfile {
  id: string;
  userId: string;
  tenantId: string;
  bio?: string;
  photo?: string;
  rating: number;
  totalReviews: number;
  isActive: boolean;
  workingHours: WorkingHours[];
}

export interface WorkingHours {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:mm
  endTime: string;
  isAvailable: boolean;
}

export interface Service {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  price: number;
  visibleCurrency: string;
  duration: number; // minutes
  isActive: boolean;
}

export interface BarberService {
  barberId: string;
  serviceId: string;
  commissionPercentage: number;
}

export interface Appointment {
  id: string;
  tenantId: string;
  clientId: string;
  barberId: string;
  serviceIds: string[];
  date: Date;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  totalAmount: number;
  notes?: string;
  createdAt: Date;
}

export interface Review {
  id: string;
  appointmentId: string;
  barberId: string;
  clientId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  tenantId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  appointmentId?: string;
  createdAt: Date;
}

export interface CommissionPayout {
  id: string;
  barberId: string;
  tenantId: string;
  periodStart: Date;
  periodEnd: Date;
  totalAmount: number;
  isPaid: boolean;
  paidAt?: Date;
}

export interface Blacklist {
  id: string;
  tenantId: string;
  phone: string;
  reason: string;
  noShowCount: number;
  createdAt: Date;
}

// Booking Flow Types
export interface BookingStep {
  barber: BarberProfile | null;
  services: Service[];
  date: Date | null;
  timeSlot: string | null;
  clientInfo: {
    name: string;
    phone: string;
    email?: string;
  } | null;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}
