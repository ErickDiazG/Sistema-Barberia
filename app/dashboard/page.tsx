import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from '@/components/dashboard/dashboard-client'

export const revalidate = 0; // Componente dinámico (siempre obtiene datos frescos)

export default async function DashboardPage() {
  const supabase = await createClient()
  
  // 1. Obtener la sesión del usuario actual
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // 2. Obtener el tenant_id (barbería) de este usuario
  const { data: dbUser } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('firebase_uid', user.id)
    .single()

  const tenantId = dbUser?.tenant_id
  if (!tenantId) {
    return (
      <div className="flex h-full items-center justify-center p-8 bg-zinc-950 text-white min-h-screen">
        <p className="text-zinc-500">No tienes una barbería asignada aún o ocurrió un error al cargar tu cuenta.</p>
      </div>
    )
  }

  // 3. Consultar datos reales de la base de datos para este tenant
  const { data: barbers } = await supabase
    .from('barber_profiles')
    .select('*, user:users(full_name, email)')
    .eq('tenant_id', tenantId)

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)

  // Consultar citas (traemos un rango amplio para no saturar, ej. mes pasado a mes próximo)
  const today = new Date()
  const startStr = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString().split('T')[0]
  const endStr = new Date(today.getFullYear(), today.getMonth() + 2, 0).toISOString().split('T')[0]

  const { data: appointments } = await supabase
    .from('appointments')
    .select(`
      *,
      appointment_services (
        service:services (id, name)
      )
    `)
    .eq('tenant_id', tenantId)
    .gte('appointment_date', startStr)
    .lte('appointment_date', endStr)

  const safeAppointments = appointments || []
  
  // Calcular métricas
  // Aproximación rápida para la fecha local (formato YYYY-MM-DD)
  // Nota: En un SaaS real, guardaríamos el timezone del Tenant en la DB
  const todayString = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0]

  const todayIncome = safeAppointments
    .filter(a => a.appointment_date === todayString && (a.status === 'confirmed' || a.status === 'completed'))
    .reduce((sum, a) => sum + Number(a.total_price), 0)

  const todayAppointments = safeAppointments.filter(a => a.appointment_date === todayString).length
  
  const pendingAppointments = safeAppointments.filter(a => a.status === 'pending').length

  const metrics = {
    todayIncome,
    todayAppointments,
    pendingAppointments
  }

  return (
    <DashboardClient 
      tenantId={tenantId}
      appointments={safeAppointments} 
      barbers={barbers || []} 
      services={services || []} 
      metrics={metrics} 
    />
  )
}
