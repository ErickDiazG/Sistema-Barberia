'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger
} from '@/components/ui/sidebar'
import { 
  Calendar, 
  LayoutDashboard, 
  Scissors, 
  Users, 
  DollarSign,
  Settings,
  LogOut,
  Ban,
  Palette
} from 'lucide-react'
import type { User, Tenant, BarberProfile } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface DashboardSidebarProps {
  user: User & { 
    tenant?: Tenant | null
    barber_profile?: BarberProfile | null 
  }
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const isOwner = user.role === 'OWNER' || user.role === 'SAAS_ADMIN'
  const isBarber = user.role === 'BARBER'
  
  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }
  
  const barberMenuItems = [
    { title: 'Panel', href: '/dashboard', icon: LayoutDashboard },
    { title: 'Mis Citas', href: '/dashboard/appointments', icon: Calendar },
  ]
  
  const ownerMenuItems = [
    { title: 'Panel', href: '/dashboard', icon: LayoutDashboard },
    { title: 'Citas', href: '/dashboard/appointments', icon: Calendar },
    { title: 'Barberos', href: '/dashboard/admin/barbers', icon: Users },
    { title: 'Servicios', href: '/dashboard/admin/services', icon: Scissors },
    { title: 'Comisiones', href: '/dashboard/admin/commissions', icon: DollarSign },
    { title: 'Caja', href: '/dashboard/admin/cash-flow', icon: DollarSign },
    { title: 'Lista Negra', href: '/dashboard/admin/blacklist', icon: Ban },
    { title: 'Branding', href: '/dashboard/admin/branding', icon: Palette },
  ]
  
  const menuItems = isOwner ? ownerMenuItems : barberMenuItems
  
  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-4">
        <Link href="/" className="flex items-center gap-3 cursor-pointer">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-foreground text-background">
            <Scissors className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">
              {user.tenant?.name || 'BarberFlow'}
            </span>
            <span className="text-xs text-muted-foreground capitalize">
              {user.role === 'OWNER' ? 'Dueño' : user.role === 'BARBER' ? 'Barbero' : user.role}
            </span>
          </div>
        </Link>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menú</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/dashboard/settings">
                <Settings className="h-4 w-4" />
                <span>Configuración</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span>Cerrar sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
