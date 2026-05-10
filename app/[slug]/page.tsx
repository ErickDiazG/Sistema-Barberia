import { notFound } from 'next/navigation';
import { getTenantBySlug, getBarbersByTenant, getServicesByTenant } from '@/app/actions/booking';
import { BookingBoothClient } from '@/components/booking/booking-booth-client';
import { Scissors } from 'lucide-react';

export const revalidate = 60; // Revalidate at most every minute

export default async function BookingBoothPage({ params }: { params: Promise<{ slug: string }> }) {
  // Wait for params in Next.js 15+
  const { slug } = await params;

  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 text-white p-4">
        <div className="h-16 w-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 border border-zinc-800">
          <Scissors className="h-8 w-8 text-zinc-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-center">Barbería no encontrada</h1>
        <p className="text-zinc-400 text-center max-w-md">
          No pudimos encontrar una barbería con el enlace "{slug}". Verifica que la dirección sea correcta.
        </p>
      </div>
    );
  }

  // Fetch barbers and services for this tenant
  const [barbers, services] = await Promise.all([
    getBarbersByTenant(tenant.id.toString()),
    getServicesByTenant(tenant.id.toString())
  ]);

  return (
    <BookingBoothClient 
      tenant={tenant} 
      barbers={barbers} 
      services={services} 
    />
  );
}
