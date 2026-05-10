'use server'

import { createClient } from '@/lib/supabase/server'
import type { Tenant, BarberProfile, Service, WorkingHours, Appointment, User } from '@/lib/types'
import { addMinutes, format, parse, isBefore, isAfter, startOfDay } from 'date-fns'

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('slug', slug)
    .single()
  
  if (error || !data) return null
  return data as Tenant
}

export async function getBarbersByTenant(tenantId: string): Promise<(BarberProfile & { user: User })[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('barber_profiles')
    .select(`
      *,
      user:users(*)
    `)
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
  
  if (error || !data) return []
  return data as (BarberProfile & { user: User })[]
}

export async function getServicesByTenant(tenantId: string): Promise<Service[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('price', { ascending: true })
  
  if (error || !data) return []
  return data as Service[]
}

export async function getBarberWorkingHours(barberId: string): Promise<WorkingHours[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('working_hours')
    .select('*')
    .eq('barber_id', barberId)
    .eq('is_active', true)
  
  if (error || !data) return []
  return data as WorkingHours[]
}

export async function getBarberAppointments(barberId: string, date: string): Promise<Appointment[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('barber_id', barberId)
    .eq('appointment_date', date)
    .not('status', 'eq', 'cancelled')
  
  if (error || !data) return []
  return data as Appointment[]
}

export async function getAvailableSlots(
  barberId: string,
  date: string,
  totalDurationMinutes: number,
  simultaneousSlots: number = 1
): Promise<string[]> {
  const workingHours = await getBarberWorkingHours(barberId)
  const appointments = await getBarberAppointments(barberId, date)
  
  const dayOfWeek = new Date(date).getDay()
  const todayHours = workingHours.find(wh => wh.day_of_week === dayOfWeek)
  
  if (!todayHours) return []
  
  const slots: string[] = []
  const startTime = parse(todayHours.start_time, 'HH:mm:ss', new Date())
  const endTime = parse(todayHours.end_time, 'HH:mm:ss', new Date())
  
  let currentSlot = startTime
  const now = new Date()
  const selectedDate = new Date(date)
  const isToday = startOfDay(now).getTime() === startOfDay(selectedDate).getTime()
  
  while (isBefore(addMinutes(currentSlot, totalDurationMinutes), endTime) || 
         format(addMinutes(currentSlot, totalDurationMinutes), 'HH:mm') === format(endTime, 'HH:mm')) {
    const slotTime = format(currentSlot, 'HH:mm')
    const slotEnd = format(addMinutes(currentSlot, totalDurationMinutes), 'HH:mm')
    
    // Skip past slots if today
    if (isToday && isBefore(currentSlot, now)) {
      currentSlot = addMinutes(currentSlot, 30)
      continue
    }
    
    // Count overlapping appointments for this slot
    const overlappingCount = appointments.filter(apt => {
      const aptStart = apt.start_time.substring(0, 5)
      const aptEnd = apt.end_time.substring(0, 5)
      return !(slotEnd <= aptStart || slotTime >= aptEnd)
    }).length
    
    if (overlappingCount < simultaneousSlots) {
      slots.push(slotTime)
    }
    
    currentSlot = addMinutes(currentSlot, 30)
  }
  
  return slots
}

export async function checkBlacklist(tenantId: string, phone: string): Promise<boolean> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('blacklist')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('phone', phone)
    .single()
  
  return !!data
}

export async function createAppointment(data: {
  tenantId: string
  barberId: string
  clientName: string
  clientPhone: string
  date: string
  startTime: string
  services: Service[]
  notes?: string
  paymentMethod?: 'stripe' | 'mercadopago' | 'cash'
}): Promise<{ success: boolean; appointmentId?: string; error?: string }> {
  const supabase = await createClient()
  
  // Check blacklist
  const isBlacklisted = await checkBlacklist(data.tenantId, data.clientPhone)
  if (isBlacklisted) {
    return { success: false, error: 'Este número de teléfono no puede realizar reservas.' }
  }
  
  // Calculate total duration and price
  const totalDuration = data.services.reduce((acc, s) => acc + s.duration_minutes, 0)
  const totalPrice = data.services.reduce((acc, s) => acc + Number(s.price), 0)
  
  // Calculate end time
  const startDateTime = parse(data.startTime, 'HH:mm', new Date())
  const endDateTime = addMinutes(startDateTime, totalDuration)
  const endTime = format(endDateTime, 'HH:mm:ss')
  
  // Create appointment
  const { data: appointment, error: aptError } = await supabase
    .from('appointments')
    .insert({
      tenant_id: data.tenantId,
      barber_id: data.barberId,
      client_name: data.clientName,
      client_phone: data.clientPhone,
      appointment_date: data.date,
      start_time: `${data.startTime}:00`,
      end_time: endTime,
      total_price: totalPrice,
      status: 'pending',
      payment_status: data.paymentMethod === 'cash' ? 'unpaid' : 'unpaid',
      payment_method: data.paymentMethod || null,
      notes: data.notes || null
    })
    .select('id')
    .single()
  
  if (aptError || !appointment) {
    return { success: false, error: 'Error al crear la cita. Intenta de nuevo.' }
  }
  
  // Get commission percentages for services
  const { data: barberServices } = await supabase
    .from('barber_services')
    .select('service_id, commission_percent')
    .eq('barber_id', data.barberId)
  
  const commissionMap = new Map(barberServices?.map(bs => [bs.service_id, bs.commission_percent]) || [])
  
  // Create appointment services
  const appointmentServices = data.services.map(service => ({
    appointment_id: appointment.id,
    service_id: service.id,
    price_at_booking: service.price,
    commission_percent_at_booking: commissionMap.get(service.id) || 50
  }))
  
  const { error: servicesError } = await supabase
    .from('appointment_services')
    .insert(appointmentServices)
  
  if (servicesError) {
    // Rollback appointment
    await supabase.from('appointments').delete().eq('id', appointment.id)
    return { success: false, error: 'Error al guardar los servicios.' }
  }
  
  return { success: true, appointmentId: appointment.id }
}
