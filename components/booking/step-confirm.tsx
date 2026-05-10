'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useBookingStore } from '@/lib/booking-store'
import { createAppointment } from '@/app/actions/booking'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { ChevronLeft, CreditCard, Banknote, AlertCircle, CheckCircle2 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface StepConfirmProps {
  allowPayAtLocation: boolean
}

export function StepConfirm({ allowPayAtLocation }: StepConfirmProps) {
  const router = useRouter()
  const { 
    tenant,
    selectedBarber,
    selectedServices,
    selectedDate,
    selectedTime,
    clientName,
    clientPhone,
    notes,
    setClientName,
    setClientPhone,
    setNotes,
    setStep,
    getTotalPrice,
    reset
  } = useBookingStore()
  
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'stripe'>('cash')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  const totalPrice = getTotalPrice()
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: tenant?.currency || 'MXN',
    }).format(price)
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!tenant || !selectedBarber || !selectedDate || !selectedTime) {
      setError('Faltan datos de la reserva')
      return
    }
    
    if (!clientName.trim() || !clientPhone.trim()) {
      setError('Por favor ingresa tu nombre y teléfono')
      return
    }
    
    // Basic phone validation
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(clientPhone.replace(/\D/g, ''))) {
      setError('Ingresa un número de teléfono válido (10 dígitos)')
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      const result = await createAppointment({
        tenantId: tenant.id,
        barberId: selectedBarber.id,
        clientName: clientName.trim(),
        clientPhone: clientPhone.replace(/\D/g, ''),
        date: format(selectedDate, 'yyyy-MM-dd'),
        startTime: selectedTime,
        services: selectedServices,
        notes: notes.trim() || undefined,
        paymentMethod: paymentMethod === 'cash' ? 'cash' : 'stripe'
      })
      
      if (!result.success) {
        setError(result.error || 'Error al crear la cita')
        return
      }
      
      // If stripe payment, redirect to payment
      if (paymentMethod === 'stripe') {
        // For now, just show success - Stripe integration will be added later
        setSuccess(true)
      } else {
        setSuccess(true)
      }
    } catch {
      setError('Error al procesar tu reserva. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }
  
  if (success) {
    return (
      <div className="py-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="mt-6 text-2xl font-bold">¡Reserva confirmada!</h2>
        <p className="mt-2 text-muted-foreground">
          Tu cita ha sido agendada exitosamente.
        </p>
        <div className="mt-6 rounded-lg bg-muted/50 p-4 text-left">
          <p className="text-sm text-muted-foreground">Detalles de tu cita:</p>
          <p className="mt-2 font-medium">
            {selectedDate && format(selectedDate, "EEEE d 'de' MMMM", { locale: es })} a las {selectedTime}
          </p>
          <p className="text-sm text-muted-foreground">
            con {selectedBarber?.user?.full_name}
          </p>
        </div>
        {paymentMethod === 'cash' && (
          <p className="mt-4 text-sm text-muted-foreground">
            Recuerda llegar 5 minutos antes y pagar en el local.
          </p>
        )}
        <Button 
          className="mt-8"
          onClick={() => {
            reset()
            router.refresh()
          }}
        >
          Hacer otra reserva
        </Button>
      </div>
    )
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Confirma tu reserva</h2>
        <p className="mt-1 text-muted-foreground">
          Ingresa tus datos para finalizar
        </p>
      </div>
      
      {/* Booking Summary */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3">Resumen de tu cita</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Barbero:</span>
            <span className="font-medium">{selectedBarber?.user?.full_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Fecha:</span>
            <span className="font-medium">
              {selectedDate && format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Hora:</span>
            <span className="font-medium">{selectedTime}</span>
          </div>
          <div className="border-t pt-2 mt-2">
            <p className="text-muted-foreground mb-1">Servicios:</p>
            {selectedServices.map(service => (
              <div key={service.id} className="flex justify-between">
                <span>{service.name}</span>
                <span>{formatPrice(Number(service.price))}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t pt-2 font-bold">
            <span>Total:</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </div>
      </Card>
      
      {/* Client Info */}
      <div className="space-y-4">
        <h3 className="font-semibold">Tus datos</h3>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre completo *</Label>
            <Input
              id="name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Tu nombre"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Teléfono *</Label>
            <Input
              id="phone"
              type="tel"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="10 dígitos"
              required
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="notes">Notas (opcional)</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Algún detalle que quieras mencionar..."
            rows={3}
          />
        </div>
      </div>
      
      {/* Payment Method */}
      <div className="space-y-4">
        <h3 className="font-semibold">Método de pago</h3>
        
        <RadioGroup
          value={paymentMethod}
          onValueChange={(value) => setPaymentMethod(value as 'cash' | 'stripe')}
          className="grid gap-3 sm:grid-cols-2"
        >
          {allowPayAtLocation && (
            <Label
              htmlFor="cash"
              className="flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition-colors [&:has(:checked)]:border-foreground"
            >
              <RadioGroupItem value="cash" id="cash" />
              <Banknote className="h-5 w-5" />
              <div>
                <p className="font-medium">Pagar en el local</p>
                <p className="text-sm text-muted-foreground">Efectivo o tarjeta</p>
              </div>
            </Label>
          )}
          
          <Label
            htmlFor="stripe"
            className="flex cursor-pointer items-center gap-3 rounded-lg border-2 p-4 transition-colors [&:has(:checked)]:border-foreground"
          >
            <RadioGroupItem value="stripe" id="stripe" />
            <CreditCard className="h-5 w-5" />
            <div>
              <p className="font-medium">Pagar ahora</p>
              <p className="text-sm text-muted-foreground">Tarjeta de crédito/débito</p>
            </div>
          </Label>
        </RadioGroup>
      </div>
      
      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-4 text-destructive">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}
      
      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" type="button" onClick={() => setStep(3)}>
          <ChevronLeft className="mr-2 h-4 w-4" />
          Atrás
        </Button>
        <Button size="lg" type="submit" disabled={loading}>
          {loading ? (
            <>
              <Spinner className="mr-2 h-4 w-4" />
              Procesando...
            </>
          ) : paymentMethod === 'stripe' ? (
            <>
              Pagar {formatPrice(totalPrice)}
            </>
          ) : (
            'Confirmar reserva'
          )}
        </Button>
      </div>
    </form>
  )
}
