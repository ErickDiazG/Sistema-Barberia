import { notFound } from 'next/navigation'
import { getTenantBySlug, getBarbersByTenant, getServicesByTenant } from '@/app/actions/booking'
import { BookingWizard } from '@/components/booking/booking-wizard'

interface BookingPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BookingPageProps) {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  
  if (!tenant) {
    return { title: 'Barbería no encontrada' }
  }
  
  return {
    title: `Reservar en ${tenant.name} | BarberFlow`,
    description: `Agenda tu cita en ${tenant.name}. Reserva en línea de forma rápida y segura.`,
  }
}

export default async function BookingPage({ params }: BookingPageProps) {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  
  if (!tenant) {
    notFound()
  }
  
  const [barbers, services] = await Promise.all([
    getBarbersByTenant(tenant.id),
    getServicesByTenant(tenant.id)
  ])
  
  return (
    <main 
      className="min-h-screen"
      style={{
        '--tenant-primary': tenant.primary_color,
        '--tenant-secondary': tenant.secondary_color,
      } as React.CSSProperties}
    >
      <BookingWizard 
        tenant={tenant}
        barbers={barbers}
        services={services}
      />
    </main>
  )
}
