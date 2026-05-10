'use client'

import { useBookingStore } from '@/lib/booking-store'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Star, User, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StepBarber() {
  const { barbers, selectedBarber, selectBarber, setStep } = useBookingStore()
  
  const handleSelectBarber = (barber: typeof barbers[0]) => {
    selectBarber(barber)
  }
  
  const handleContinue = () => {
    if (selectedBarber) {
      setStep(2)
    }
  }
  
  // Option to skip barber selection (any available)
  const handleAnyBarber = () => {
    if (barbers.length > 0) {
      // Select first barber as default
      selectBarber(barbers[0])
      setStep(2)
    }
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Elige tu barbero</h2>
        <p className="mt-1 text-muted-foreground">
          Selecciona el barbero con quien deseas agendar tu cita
        </p>
      </div>
      
      {/* Any Barber Option */}
      <Card 
        className={cn(
          "cursor-pointer border-2 p-4 transition-all hover:border-foreground/50",
          !selectedBarber && "border-foreground"
        )}
        onClick={handleAnyBarber}
      >
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <User className="h-7 w-7 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">Cualquier barbero disponible</h3>
            <p className="text-sm text-muted-foreground">
              Asignaremos el primer horario disponible
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </div>
      </Card>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">O elige un barbero</span>
        </div>
      </div>
      
      {/* Barber List */}
      <div className="grid gap-4 sm:grid-cols-2">
        {barbers.map((barber) => (
          <Card
            key={barber.id}
            className={cn(
              "cursor-pointer border-2 p-4 transition-all hover:border-foreground/50",
              selectedBarber?.id === barber.id && "border-foreground"
            )}
            onClick={() => handleSelectBarber(barber)}
          >
            <div className="flex items-start gap-4">
              {barber.photo_url ? (
                <img
                  src={barber.photo_url}
                  alt={barber.user?.full_name || 'Barbero'}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">
                  {barber.user?.full_name || 'Barbero'}
                </h3>
                {barber.bio && (
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {barber.bio}
                  </p>
                )}
                {barber.total_reviews > 0 && (
                  <div className="mt-2 flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">
                      {Number(barber.average_rating).toFixed(1)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      ({barber.total_reviews} reseñas)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {barbers.length === 0 && (
        <div className="py-12 text-center">
          <User className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 font-semibold">No hay barberos disponibles</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Por el momento no hay barberos registrados en esta barbería
          </p>
        </div>
      )}
      
      {selectedBarber && (
        <div className="flex justify-end">
          <Button size="lg" onClick={handleContinue}>
            Continuar
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
