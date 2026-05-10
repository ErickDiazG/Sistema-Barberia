'use server'

import { createClient } from '@/lib/supabase/server'
import type { BarberProfile, Service, User, Blacklist, Transaction, CommissionPayout, Tenant } from '@/lib/types'
import { startOfMonth, endOfMonth, format } from 'date-fns'

// ==================== BARBER MANAGEMENT ====================

export async function getBarbersByTenantWithUsers(tenantId: string): Promise<(BarberProfile & { user: User })[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('barber_profiles')
    .select(`
      *,
      user:users(*)
    `)
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
  
  if (error || !data) return []
  return data as (BarberProfile & { user: User })[]
}

export async function createBarber(data: {
  tenantId: string
  email: string
  password: string
  fullName: string
  phone?: string
  bio?: string
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  // Create auth user with barber role
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: {
      full_name: data.fullName,
      role: 'BARBER'
    }
  })
  
  if (authError) {
    // Fallback: try regular signup (for non-admin scenarios)
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
          role: 'BARBER'
        }
      }
    })
    
    if (signUpError) {
      return { success: false, error: signUpError.message }
    }
    
    if (!signUpData.user) {
      return { success: false, error: 'No se pudo crear el usuario' }
    }
    
    // Update user tenant and role
    await supabase
      .from('users')
      .update({ 
        tenant_id: data.tenantId, 
        role: 'BARBER',
        phone: data.phone || null 
      })
      .eq('id', signUpData.user.id)
    
    // Create barber profile
    const { error: profileError } = await supabase
      .from('barber_profiles')
      .insert({
        user_id: signUpData.user.id,
        tenant_id: data.tenantId,
        bio: data.bio || null
      })
    
    if (profileError) {
      return { success: false, error: profileError.message }
    }
    
    return { success: true }
  }
  
  if (!authData.user) {
    return { success: false, error: 'No se pudo crear el usuario' }
  }
  
  // Update user tenant and role
  await supabase
    .from('users')
    .update({ 
      tenant_id: data.tenantId, 
      role: 'BARBER',
      phone: data.phone || null 
    })
    .eq('id', authData.user.id)
  
  // Create barber profile
  const { error: profileError } = await supabase
    .from('barber_profiles')
    .insert({
      user_id: authData.user.id,
      tenant_id: data.tenantId,
      bio: data.bio || null
    })
  
  if (profileError) {
    return { success: false, error: profileError.message }
  }
  
  return { success: true }
}

export async function updateBarber(
  barberId: string,
  data: { bio?: string; is_active?: boolean }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('barber_profiles')
    .update(data)
    .eq('id', barberId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function assignServicesToBarber(
  barberId: string,
  serviceAssignments: { service_id: string; commission_percent: number }[]
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  // Remove existing assignments
  await supabase
    .from('barber_services')
    .delete()
    .eq('barber_id', barberId)
  
  if (serviceAssignments.length === 0) {
    return { success: true }
  }
  
  // Insert new assignments
  const { error } = await supabase
    .from('barber_services')
    .insert(
      serviceAssignments.map(sa => ({
        barber_id: barberId,
        service_id: sa.service_id,
        commission_percent: sa.commission_percent
      }))
    )
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function setBarberWorkingHours(
  barberId: string,
  hours: { day_of_week: number; start_time: string; end_time: string; is_active: boolean }[]
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  // Remove existing hours
  await supabase
    .from('working_hours')
    .delete()
    .eq('barber_id', barberId)
  
  // Insert new hours
  const { error } = await supabase
    .from('working_hours')
    .insert(
      hours.map(h => ({
        barber_id: barberId,
        day_of_week: h.day_of_week,
        start_time: h.start_time,
        end_time: h.end_time,
        is_active: h.is_active
      }))
    )
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

// ==================== SERVICE MANAGEMENT ====================

export async function getServices(tenantId: string): Promise<Service[]> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name', { ascending: true })
  
  return data as Service[] || []
}

export async function createService(data: {
  tenantId: string
  name: string
  description?: string
  price: number
  durationMinutes: number
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('services')
    .insert({
      tenant_id: data.tenantId,
      name: data.name,
      description: data.description || null,
      price: data.price,
      duration_minutes: data.durationMinutes
    })
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function updateService(
  serviceId: string,
  data: { name?: string; description?: string; price?: number; duration_minutes?: number; is_active?: boolean }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('services')
    .update(data)
    .eq('id', serviceId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function deleteService(serviceId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  // Soft delete - just deactivate
  const { error } = await supabase
    .from('services')
    .update({ is_active: false })
    .eq('id', serviceId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

// ==================== CASH FLOW ====================

export async function getTransactions(
  tenantId: string,
  startDate: string,
  endDate: string
): Promise<Transaction[]> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('transactions')
    .select('*')
    .eq('tenant_id', tenantId)
    .gte('created_at', `${startDate}T00:00:00`)
    .lte('created_at', `${endDate}T23:59:59`)
    .order('created_at', { ascending: false })
  
  return data as Transaction[] || []
}

export async function createTransaction(data: {
  tenantId: string
  type: 'income' | 'expense'
  amount: number
  description: string
  category?: string
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  const { error } = await supabase
    .from('transactions')
    .insert({
      tenant_id: data.tenantId,
      type: data.type,
      amount: data.amount,
      description: data.description,
      category: data.category || null,
      created_by: user?.id || null
    })
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

// ==================== COMMISSIONS ====================

export async function getBarberCommissions(
  tenantId: string,
  startDate: string,
  endDate: string
): Promise<{
  barberId: string
  barberName: string
  totalServices: number
  totalRevenue: number
  totalCommission: number
}[]> {
  const supabase = await createClient()
  
  // Get completed appointments with services
  const { data: appointments } = await supabase
    .from('appointments')
    .select(`
      barber_id,
      total_price,
      barber:barber_profiles(user:users(full_name)),
      services:appointment_services(price_at_booking, commission_percent_at_booking)
    `)
    .eq('tenant_id', tenantId)
    .eq('status', 'completed')
    .gte('appointment_date', startDate)
    .lte('appointment_date', endDate)
  
  if (!appointments) return []
  
  // Group by barber
  const barberMap = new Map<string, {
    barberId: string
    barberName: string
    totalServices: number
    totalRevenue: number
    totalCommission: number
  }>()
  
  for (const apt of appointments) {
    const barberId = apt.barber_id
    const barberName = (apt.barber as { user?: { full_name?: string } })?.user?.full_name || 'Sin nombre'
    
    const existing = barberMap.get(barberId) || {
      barberId,
      barberName,
      totalServices: 0,
      totalRevenue: 0,
      totalCommission: 0
    }
    
    existing.totalServices += 1
    existing.totalRevenue += Number(apt.total_price)
    
    // Calculate commission from services
    const services = apt.services as { price_at_booking: number; commission_percent_at_booking: number }[] || []
    for (const service of services) {
      existing.totalCommission += Number(service.price_at_booking) * (Number(service.commission_percent_at_booking) / 100)
    }
    
    barberMap.set(barberId, existing)
  }
  
  return Array.from(barberMap.values())
}

// ==================== BLACKLIST ====================

export async function getBlacklist(tenantId: string): Promise<Blacklist[]> {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from('blacklist')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
  
  return data as Blacklist[] || []
}

export async function addToBlacklist(data: {
  tenantId: string
  phone: string
  reason?: string
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('blacklist')
    .insert({
      tenant_id: data.tenantId,
      phone: data.phone,
      reason: data.reason || null
    })
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

export async function removeFromBlacklist(blacklistId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('blacklist')
    .delete()
    .eq('id', blacklistId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

// ==================== BRANDING ====================

export async function updateTenantBranding(
  tenantId: string,
  data: {
    name?: string
    logo_url?: string
    banner_url?: string
    primary_color?: string
    secondary_color?: string
  }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('tenants')
    .update(data)
    .eq('id', tenantId)
  
  if (error) {
    return { success: false, error: error.message }
  }
  
  return { success: true }
}

// ==================== APPOINTMENTS ====================

export async function completeAppointment(appointmentId: string, tenantId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  // 1. Get the appointment to check its price and details
  const { data: appointment, error: getError } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', appointmentId)
    .single()

  if (getError || !appointment) {
    return { success: false, error: 'No se encontró la cita' }
  }

  // 2. Update appointment status to completed
  const { error: updateError } = await supabase
    .from('appointments')
    .update({ status: 'completed', payment_status: 'paid' })
    .eq('id', appointmentId)

  if (updateError) {
    return { success: false, error: updateError.message }
  }

  // 3. Create an income transaction automatically
  const { data: { user } } = await supabase.auth.getUser()
  
  const { error: transactionError } = await supabase
    .from('transactions')
    .insert({
      tenant_id: tenantId,
      appointment_id: appointmentId,
      type: 'income',
      amount: appointment.total_price,
      description: `Pago de cita - ${appointment.client_name}`,
      category: 'Servicios',
      created_by: user?.id || null
    })

  if (transactionError) {
    console.error('Error creating transaction:', transactionError)
  }

  return { success: true }
}
