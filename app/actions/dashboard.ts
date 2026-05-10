'use server'

import { createClient } from '@/lib/supabase/server'
import type { Appointment, BarberProfile, User, Service, DashboardStats, AppointmentStatus } from '@/lib/types'
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMinutes, parse } from 'date-fns'

export async function getCurrentUser(): Promise<(User & { barber_profile?: BarberProfile }) | null> {
  const supabase = await createClient()
  
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null
  
  const { data: user } = await supabase
    .from('users')
    .select(`
      *,
      barber_profile:barber_profiles(*)
    `)
    .eq('id', authUser.id)
    .single()
  
  return user as (User & { barber_profile?: BarberProfile }) | null
}

export async function getBarberDashboardStats(barberId: string): Promise<DashboardStats> {
  const supabase = await createClient()
  const today = format(new Date(), 'yyyy-MM-dd')
  
  const { data: appointments } = await supabase
    .from('appointments')
    .select('status, total_price, payment_status')
    .eq('barber_id', barberId)
    .eq('appointment_date', today)
  
  const stats: DashboardStats = {
    todayAppointments: appointments?.length || 0,
    pendingAppointments: appointments?.filter(a => a.status === 'pending' || a.status === 'confirmed').length || 0,
    completedToday: appointments?.filter(a => a.status === 'completed').length || 0,
    todayRevenue: appointments
      ?.filter(a => a.status === 'completed' && a.payment_status === 'paid')
      .reduce((sum, a) => sum + Number(a.total_price), 0) || 0
  }
  
  return stats
}

export interface AppointmentWithDetails extends Appointment {
  barber?: BarberProfile & { user?: User }
  services?: { service: Service; price_at_booking: number }[]
}

export async function getBarberAppointments(
  barberId: string,
  date: string
): Promise<AppointmentWithDetails[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      barber:barber_profiles(*, user:users(*)),
      services:appointment_services(
        price_at_booking,
        service:services(*)
      )
    `)
    .eq('barber_id', barberId)
    .eq('appointment_date', date)
    .order('start_time', { ascending: true })
  
  if (error) {
    console.error('Error fetching appointments:', error)
    return []
  }
  
  return data as AppointmentWithDetails[]
}

export async function getTenantAppointments(
  tenantId: string,
  startDate: string,
  endDate: string
): Promise<AppointmentWithDetails[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      barber:barber_profiles(*, user:users(*)),
      services:appointment_services(
        price_at_booking,
        service:services(*)
      )
    `)
    .eq('tenant_id', tenantId)
    .gte('appointment_date', startDate)
    .lte('appointment_date', endDate)
    .order('appointment_date', { ascending: true })
    .order('start_time', { ascending: true })
  
  if (error) {
    console.error('Error fetching appointments:', error)
    return []
  }
  
  return data as AppointmentWithDetails[]
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus,
  paymentStatus?: 'unpaid' | 'paid'
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const updateData: Record<string, unknown> = { status }
  if (paymentStatus) {
    updateData.payment_status = paymentStatus
  }
  
  // If marking as no-show, update blacklist
  if (status === 'no-show') {
    const { data: appointment } = await supabase
      .from('appointments')
      .select('tenant_id, client_phone')
      .eq('id', appointmentId)
      .single()
    
    if (appointment) {
      // Upsert to blacklist
      await supabase
        .from('blacklist')
        .upsert({
          tenant_id: appointment.tenant_id,
          phone: appointment.client_phone,
          reason: 'No-show automático',
          no_show_count: 1
        }, {
          onConflict: 'tenant_id,phone'
        })
      
      // Increment no_show_count if already exists
      await supabase.rpc('increment_no_show_count', {
        p_tenant_id: appointment.tenant_id,
        p_phone: appointment.client_phone
      }).catch(() => {
        // Function might not exist yet, that's okay
      })
    }
  }
  
  // If completing and paid, create transaction
  if (status === 'completed' && paymentStatus === 'paid') {
    const { data: appointment } = await supabase
      .from('appointments')
      .select('tenant_id, total_price, client_name')
      .eq('id', appointmentId)
      .single()
    
    if (appointment) {
      await supabase.from('transactions').insert({
        tenant_id: appointment.tenant_id,
        appointment_id: appointmentId,
        type: 'income',
        amount: appointment.total_price,
        description: `Cita completada - ${appointment.client_name}`,
        category: 'servicio'
      })
    }
  }
  
  const { error } = await supabase
    .from('appointments')
    .update(updateData)
    .eq('id', appointmentId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function cancelAppointment(
  appointmentId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('appointments')
    .update({ 
      status: 'cancelled',
      notes: reason ? `Cancelado: ${reason}` : 'Cancelado'
    })
    .eq('id', appointmentId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function getBarberServices(barberId: string): Promise<Service[]> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('barber_services')
    .select('service:services(*)')
    .eq('barber_id', barberId)
  
  if (!data) return []
  
  return data.map(d => d.service).filter(Boolean) as Service[]
}

export async function createQuickAppointment(data: {
  tenantId: string
  barberId: string
  clientName: string
  clientPhone: string
  serviceIds: string[]
  startTime: string
  date: string
}): Promise<{ success: boolean; appointmentId?: string; error?: string }> {
  const supabase = await createClient()
  
  // Get services
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .in('id', data.serviceIds)
  
  if (!services || services.length === 0) {
    return { success: false, error: 'Servicios no encontrados' }
  }
  
  // Calculate total
  const totalDuration = services.reduce((acc, s) => acc + s.duration_minutes, 0)
  const totalPrice = services.reduce((acc, s) => acc + Number(s.price), 0)
  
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
      status: 'confirmed',
      payment_status: 'unpaid',
      payment_method: 'cash'
    })
    .select('id')
    .single()
  
  if (aptError || !appointment) {
    return { success: false, error: 'Error al crear la cita' }
  }
  
  // Get commission percentages
  const { data: barberServices } = await supabase
    .from('barber_services')
    .select('service_id, commission_percent')
    .eq('barber_id', data.barberId)
  
  const commissionMap = new Map(barberServices?.map(bs => [bs.service_id, bs.commission_percent]) || [])
  
  // Create appointment services
  const appointmentServices = services.map(service => ({
    appointment_id: appointment.id,
    service_id: service.id,
    price_at_booking: service.price,
    commission_percent_at_booking: commissionMap.get(service.id) || 50
  }))
  
  await supabase.from('appointment_services').insert(appointmentServices)
  
  return { success: true, appointmentId: appointment.id }
}
