'use client'

import { useEffect } from 'react'
import { useBookingStore } from '@/lib/booking-store'
import type { Tenant, BarberProfile, Service, User } from '@/lib/types'
import { BookingHeader } from './booking-header'
import { StepBarber } from './step-barber'
import { StepServices } from './step-services'
import { StepDateTime } from './step-datetime'
import { StepConfirm } from './step-confirm'
import { BookingSummary } from './booking-summary'

interface BookingWizardProps {
  tenant: Tenant
  barbers: (BarberProfile & { user: User })[]
  services: Service[]
}

export function BookingWizard({ tenant, barbers, services }: BookingWizardProps) {
  const { step, setTenant, setBarbers, setServices } = useBookingStore()
  
  useEffect(() => {
    setTenant(tenant)
    setBarbers(barbers)
    setServices(services)
  }, [tenant, barbers, services, setTenant, setBarbers, setServices])
  
  return (
    <div className="min-h-screen bg-background">
      <BookingHeader tenant={tenant} />
      
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                {[
                  { num: 1, label: 'Barbero' },
                  { num: 2, label: 'Servicios' },
                  { num: 3, label: 'Fecha y Hora' },
                  { num: 4, label: 'Confirmar' },
                ].map((s, i) => (
                  <div key={s.num} className="flex flex-1 items-center">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                          step >= s.num
                            ? 'bg-foreground text-background'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {s.num}
                      </div>
                      <span className="mt-2 text-xs font-medium text-muted-foreground">
                        {s.label}
                      </span>
                    </div>
                    {i < 3 && (
                      <div
                        className={`mx-2 h-0.5 flex-1 transition-colors ${
                          step > s.num ? 'bg-foreground' : 'bg-muted'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Step Content */}
            <div className="rounded-xl border bg-card p-6 shadow-sm">
              {step === 1 && <StepBarber />}
              {step === 2 && <StepServices />}
              {step === 3 && <StepDateTime simultaneousSlots={tenant.simultaneous_slots} />}
              {step === 4 && <StepConfirm allowPayAtLocation={tenant.allow_pay_at_location} />}
            </div>
          </div>
          
          {/* Sidebar Summary */}
          <div className="hidden lg:block">
            <BookingSummary />
          </div>
        </div>
      </div>
    </div>
  )
}
