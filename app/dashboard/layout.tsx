import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardSidebar } from '@/components/dashboard/sidebar'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Get user data with role and tenant
  const { data: userData } = await supabase
    .from('users')
    .select(`
      *,
      tenant:tenants(*),
      barber_profile:barber_profiles(*)
    `)
    .eq('firebase_uid', user.id)
    .single()
  
  if (!userData) {
    redirect('/auth/login')
  }
  
  return (
    <SidebarProvider>
      <DashboardSidebar user={userData} />
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
