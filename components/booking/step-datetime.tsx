'use client'

import { useState, useEffect, useCallback } from 'react'
import { useBookingStore } from '@/lib/booking-store'
import { getAvailableSlots } from '@/app/actions/booking'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { format, addDays, isBefore, startOfDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface StepDateTimeProps {
  simultaneousSlots: number
}

export function StepDateTime({ simultaneousSlots }: StepDateTimeProps) {
  const { 
    selectedBarber,
    selectedServices,
    selectedDate, 
    selectedTime, 
    setSelectedDate, 
    setSelectedTime,
    setStep,
    getTotalDuration
  } = useBookingStore()
  
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  
  const totalDuration = getTotalDuration()
  
  const fetchSlots = useCallback(async () => {
    if (!selectedBarber || !selectedDate) return
    
    setLoading(true)
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const slots = await getAvailableSlots(
        selectedBarber.id,
        dateStr,
        totalDuration,
        simultaneousSlots
      )
      setAvailableSlots(slots)
    } catch (error) {
      console.error('Error fetching slots:', error)
      setAvailableSlots([])
    } finally {
      setLoading(false)
    }
  }, [selectedBarber, selectedDate, totalDuration, simultaneousSlots])
  
  useEffect(() => {
    fetchSlots()
  }, [fetchSlots])
  
  const handleContinue = () => {
    if (selectedDate && selectedTime) {
      setStep(4)
    }
  }
  
  const today = startOfDay(new Date())
  const maxDate = addDays(today, 30) // Allow booking up to 30 days ahead
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Elige fecha y hora</h2>
        <p className="mt-1 text-muted-foreground">
          Selecciona el día y horario de tu preferencia
        </p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        {/* Calendar */}
        <Card className="p-4">
          <h3 className="mb-4 font-semibold">Fecha</h3>
          <Calendar
            mode="single"
            selected={selectedDate || undefined}
            onSelect={(date) => setSelectedDate(date || null)}
            disabled={(date) => 
              isBefore(date, today) || 
              isBefore(maxDate, date)
            }
            locale={es}
            className="rounded-md"
          />
        </Card>
        
        {/* Time Slots */}
        <Card className="p-4">
          <h3 className="mb-4 font-semibold">Hora disponible</h3>
          
          {!selectedDate ? (
            <div className="flex h-48 items-center justify-center text-muted-foreground">
              <p>Selecciona una fecha primero</p>
            </div>
          ) : loading ? (
            <div className="flex h-48 items-center justify-center">
              <Spinner className="h-8 w-8" />
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center">
              <Clock className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="font-medium">Sin horarios disponibles</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Intenta con otra fecha
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {availableSlots.map((slot) => (
                <Button
                  key={slot}
                  variant={selectedTime === slot ? "default" : "outline"}
                  className={cn(
                    "h-auto py-3",
                    selectedTime === slot && "ring-2 ring-foreground ring-offset-2"
                  )}
                  onClick={() => setSelectedTime(slot)}
                >
                  {slot}
                </Button>
              ))}
            </div>
          )}
        </Card>
      </div>
      
      {/* Selected summary */}
      {selectedDate && selectedTime && (
        <div className="rounded-lg bg-muted/50 p-4">
          <p className="text-sm text-muted-foreground">Tu cita será:</p>
          <p className="mt-1 font-semibold">
            {format(selectedDate, "EEEE d 'de' MMMM, yyyy", { locale: es })} a las {selectedTime}
          </p>
        </div>
      )}
      
      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(2)}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Atrás
        </Button>
        <Button 
          size="lg" 
          onClick={handleContinue}
          disabled={!selectedDate || !selectedTime}
        >
          Continuar
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
