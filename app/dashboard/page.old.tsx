import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getBarberDashboardStats, getBarberAppointments, getTenantAppointments } from '@/app/actions/dashboard'
import { DashboardHeader } from '@/components/dashboard/header'
import { StatsCards } from '@/components/dashboard/stats-cards'
import { TodayAppointments } from '@/components/dashboard/today-appointments'
import { format } from 'date-fns'

export const metadata = {
  title: 'Panel | BarberFlow',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')
  
  const { data: userData } = await supabase
    .from('users')
    .select(`
      *,
      tenant:tenants(*),
      barber_profile:barber_profiles(*)
    `)
    .eq('id', user.id)
    .single()
  
  if (!userData || !userData.tenant) {
    redirect('/auth/login')
  }
  
  const today = format(new Date(), 'yyyy-MM-dd')
  const isOwner = userData.role === 'OWNER' || userData.role === 'SAAS_ADMIN'
  
  // Get appointments based on role
  let appointments
  let stats
  
  if (isOwner) {
    appointments = await getTenantAppointments(userData.tenant.id, today, today)
    // Calculate stats for all barbers
    stats = {
      todayAppointments: appointments.length,
      pendingAppointments: appointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length,
      completedToday: appointments.filter(a => a.status === 'completed').length,
      todayRevenue: appointments
        .filter(a => a.status === 'completed' && a.payment_status === 'paid')
        .reduce((sum, a) => sum + Number(a.total_price), 0)
    }
  } else if (userData.barber_profile) {
    appointments = await getBarberAppointments(userData.barber_profile.id, today)
    stats = await getBarberDashboardStats(userData.barber_profile.id)
  } else {
    appointments = []
    stats = { todayAppointments: 0, pendingAppointments: 0, completedToday: 0, todayRevenue: 0 }
  }
  
  return (
    <div className="flex flex-col">
      <DashboardHeader 
        title="Panel de Control" 
        subtitle={`Bienvenido, ${userData.full_name || 'Usuario'}`}
      />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-8">
          <StatsCards stats={stats} currency={userData.tenant.currency} />
          
          <TodayAppointments 
            appointments={appointments}
            currency={userData.tenant.currency}
            isOwner={isOwner}
          />
        </div>
      </main>
    </div>
  )
}
