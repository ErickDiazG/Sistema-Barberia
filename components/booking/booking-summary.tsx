'use client'

import { useBookingStore } from '@/lib/booking-store'
import { Card } from '@/components/ui/card'
import { User, Scissors, Calendar, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function BookingSummary() {
  const { 
    tenant,
    selectedBarber, 
    selectedServices, 
    selectedDate, 
    selectedTime,
    getTotalPrice,
    getTotalDuration
  } = useBookingStore()
  
  const totalPrice = getTotalPrice()
  const totalDuration = getTotalDuration()
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: tenant?.currency || 'MXN',
    }).format(price)
  }
  
  return (
    <Card className="sticky top-8 p-6">
      <h3 className="text-lg font-semibold mb-4">Tu reserva</h3>
      
      <div className="space-y-4">
        {/* Barber */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <User className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Barbero</p>
            <p className="font-medium">
              {selectedBarber?.user?.full_name || 'Sin seleccionar'}
            </p>
          </div>
        </div>
        
        {/* Services */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <Scissors className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Servicios</p>
            {selectedServices.length > 0 ? (
              <div className="space-y-1">
                {selectedServices.map(service => (
                  <div key={service.id} className="flex justify-between text-sm">
                    <span>{service.name}</span>
                    <span>{formatPrice(Number(service.price))}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Sin seleccionar</p>
            )}
          </div>
        </div>
        
        {/* Date */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <Calendar className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Fecha</p>
            <p className="font-medium">
              {selectedDate 
                ? format(selectedDate, "EEEE d 'de' MMMM", { locale: es })
                : 'Sin seleccionar'}
            </p>
          </div>
        </div>
        
        {/* Time */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <Clock className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Hora</p>
            <p className="font-medium">
              {selectedTime || 'Sin seleccionar'}
            </p>
          </div>
        </div>
      </div>
      
      {/* Total */}
      {selectedServices.length > 0 && (
        <div className="mt-6 border-t pt-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Duración total</span>
            <span>{totalDuration} minutos</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-bold">{formatPrice(totalPrice)}</span>
          </div>
        </div>
      )}
    </Card>
  )
}
