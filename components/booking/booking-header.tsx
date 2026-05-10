'use client'

import type { Tenant } from '@/lib/types'
import { Scissors } from 'lucide-react'

interface BookingHeaderProps {
  tenant: Tenant
}

export function BookingHeader({ tenant }: BookingHeaderProps) {
  return (
    <header 
      className="border-b px-4 py-6"
      style={{ backgroundColor: tenant.primary_color }}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-4">
        {tenant.logo_url ? (
          <img
            src={tenant.logo_url}
            alt={tenant.name}
            className="h-12 w-12 rounded-lg object-cover"
          />
        ) : (
          <div 
            className="flex h-12 w-12 items-center justify-center rounded-lg"
            style={{ backgroundColor: tenant.secondary_color }}
          >
            <Scissors className="h-6 w-6" style={{ color: tenant.primary_color }} />
          </div>
        )}
        <div>
          <h1 
            className="text-xl font-bold"
            style={{ color: tenant.secondary_color }}
          >
            {tenant.name}
          </h1>
          <p 
            className="text-sm opacity-80"
            style={{ color: tenant.secondary_color }}
          >
            Reserva tu cita
          </p>
        </div>
      </div>
    </header>
  )
}
