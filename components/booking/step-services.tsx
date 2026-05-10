'use client'

import { useBookingStore } from '@/lib/booking-store'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ChevronLeft, ChevronRight, Clock, DollarSign } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StepServices() {
  const { 
    services, 
    selectedServices, 
    toggleService, 
    setStep,
    tenant 
  } = useBookingStore()
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: tenant?.currency || 'MXN',
    }).format(price)
  }
  
  const totalPrice = selectedServices.reduce((acc, s) => acc + Number(s.price), 0)
  const totalDuration = selectedServices.reduce((acc, s) => acc + s.duration_minutes, 0)
  
  const handleContinue = () => {
    if (selectedServices.length > 0) {
      setStep(3)
    }
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Selecciona tus servicios</h2>
        <p className="mt-1 text-muted-foreground">
          Puedes elegir uno o más servicios
        </p>
      </div>
      
      {/* Services List */}
      <div className="space-y-3">
        {services.map((service) => {
          const isSelected = selectedServices.some(s => s.id === service.id)
          
          return (
            <Card
              key={service.id}
              className={cn(
                "cursor-pointer border-2 p-4 transition-all hover:border-foreground/50",
                isSelected && "border-foreground bg-foreground/5"
              )}
              onClick={() => toggleService(service)}
            >
              <div className="flex items-start gap-4">
                <Checkbox
                  checked={isSelected}
                  className="mt-1"
                  onCheckedChange={() => toggleService(service)}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">{service.name}</h3>
                      {service.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-lg">
                        {formatPrice(Number(service.price))}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{service.duration_minutes} min</span>
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
      
      {services.length === 0 && (
        <div className="py-12 text-center">
          <DollarSign className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 font-semibold">No hay servicios disponibles</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Por el momento no hay servicios registrados
          </p>
        </div>
      )}
      
      {/* Summary */}
      {selectedServices.length > 0 && (
        <div className="rounded-lg bg-muted/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {selectedServices.length} servicio{selectedServices.length > 1 ? 's' : ''} seleccionado{selectedServices.length > 1 ? 's' : ''}
            </span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                {totalDuration} min
              </span>
              <span className="font-bold">{formatPrice(totalPrice)}</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(1)}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Atrás
        </Button>
        <Button 
          size="lg" 
          onClick={handleContinue}
          disabled={selectedServices.length === 0}
        >
          Continuar
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
