import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardSidebar } from '@/components/dashboard/sidebar'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import type { UserRole } from '@/lib/types'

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

  // `firebase_uid` almacena el UUID de Supabase Auth (user.id)
  // Si la tabla users está vacía, la query devuelve null y usamos fallback
  const { data: dbUser } = await supabase
    .from('users')
    .select(`
      *,
      tenant:tenants(*)
    `)
    .eq('firebase_uid', user.id)
    .single()

  // Construir objeto de usuario compatible con el sidebar
  // Extraemos el tenant de forma segura (a veces Supabase devuelve un array en joins de 1 a 1)
  const userTenant = Array.isArray(dbUser?.tenant) ? dbUser.tenant[0] : dbUser?.tenant;

  const userData = {
    id: dbUser?.id?.toString() ?? user.id,
    email: dbUser?.email ?? user.email ?? '',
    phone: dbUser?.phone ?? null,
    full_name: dbUser?.full_name ?? user.email?.split('@')[0] ?? 'Admin',
    role: (dbUser?.role ?? 'OWNER') as UserRole,
    tenant_id: dbUser?.tenant_id?.toString() ?? null,
    created_at: dbUser?.created_at ?? new Date().toISOString(),
    tenant: userTenant ?? null,
    barber_profile: null,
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
