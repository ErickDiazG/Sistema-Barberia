'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Phone, MoreVertical, CheckCircle2, XCircle, Ban, User } from 'lucide-react'
import { updateAppointmentStatus, cancelAppointment } from '@/app/actions/dashboard'
import type { AppointmentWithDetails } from '@/app/actions/dashboard'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface AppointmentCalendarProps {
  appointments: AppointmentWithDetails[]
  selectedDate: Date
  viewMode: 'day' | 'week'
  loading: boolean
  currency: string
  onRefresh: () => void
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  confirmed: 'bg-blue-500',
  completed: 'bg-green-500',
  cancelled: 'bg-gray-400',
  'no-show': 'bg-red-500',
}

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
  'no-show': 'No asistió',
}

// Generate time slots from 8am to 10pm
const timeSlots = Array.from({ length: 15 }, (_, i) => {
  const hour = 8 + i
  return `${hour.toString().padStart(2, '0')}:00`
})

export function AppointmentCalendar({
  appointments,
  selectedDate,
  viewMode,
  loading,
  currency,
  onRefresh
}: AppointmentCalendarProps) {
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentWithDetails | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency || 'MXN',
    }).format(price)
  }
  
  const handleAction = async (
    appointmentId: string, 
    action: 'complete' | 'cancel' | 'no-show'
  ) => {
    setActionLoading(true)
    
    try {
      if (action === 'complete') {
        await updateAppointmentStatus(appointmentId, 'completed', 'paid')
      } else if (action === 'cancel') {
        await cancelAppointment(appointmentId)
      } else if (action === 'no-show') {
        await updateAppointmentStatus(appointmentId, 'no-show')
      }
      setSelectedAppointment(null)
      onRefresh()
    } catch (error) {
      console.error('Error updating appointment:', error)
    } finally {
      setActionLoading(false)
    }
  }
  
  const handleWhatsApp = (phone: string, clientName: string) => {
    const message = encodeURIComponent(`Hola ${clientName}, te recordamos tu cita de hoy.`)
    window.open(`https://wa.me/52${phone}?text=${message}`, '_blank')
  }
  
  // Get week days if in week view
  const weekDays = viewMode === 'week' 
    ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(selectedDate, { weekStartsOn: 1 }), i))
    : [selectedDate]
  
  // Group appointments by time slot
  const getAppointmentsForSlot = (time: string, date: Date) => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date)
      const aptTime = apt.start_time.substring(0, 5)
      const slotHour = parseInt(time.split(':')[0])
      const aptHour = parseInt(aptTime.split(':')[0])
      return isSameDay(aptDate, date) && aptHour === slotHour
    })
  }
  
  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }
  
  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Header with days */}
          <div className="grid border-b bg-muted/50" style={{ 
            gridTemplateColumns: viewMode === 'week' ? '80px repeat(7, 1fr)' : '80px 1fr' 
          }}>
            <div className="p-3 text-center text-sm font-medium text-muted-foreground border-r">
              Hora
            </div>
            {weekDays.map((day, i) => (
              <div 
                key={i} 
                className={cn(
                  "p-3 text-center border-r last:border-r-0",
                  isSameDay(day, new Date()) && "bg-foreground/5"
                )}
              >
                <div className="text-sm font-medium">
                  {format(day, 'EEEE', { locale: es })}
                </div>
                <div className={cn(
                  "text-2xl font-bold",
                  isSameDay(day, new Date()) && "text-foreground"
                )}>
                  {format(day, 'd')}
                </div>
              </div>
            ))}
          </div>
          
          {/* Time slots grid */}
          <div className="max-h-[600px] overflow-y-auto">
            {timeSlots.map((time) => (
              <div 
                key={time}
                className="grid border-b"
                style={{ 
                  gridTemplateColumns: viewMode === 'week' ? '80px repeat(7, 1fr)' : '80px 1fr',
                  minHeight: '80px'
                }}
              >
                <div className="p-2 text-center text-sm text-muted-foreground border-r">
                  {time}
                </div>
                {weekDays.map((day, dayIndex) => {
                  const slotAppointments = getAppointmentsForSlot(time, day)
                  
                  return (
                    <div 
                      key={dayIndex}
                      className={cn(
                        "p-1 border-r last:border-r-0 relative",
                        isSameDay(day, new Date()) && "bg-foreground/5"
                      )}
                    >
                      {slotAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className={cn(
                            "rounded p-2 mb-1 cursor-pointer text-white text-xs",
                            statusColors[apt.status],
                            apt.status === 'cancelled' && "opacity-50"
                          )}
                          onClick={() => setSelectedAppointment(apt)}
                        >
                          <div className="font-medium truncate">
                            {apt.start_time.substring(0, 5)} - {apt.client_name}
                          </div>
                          {viewMode === 'day' && (
                            <div className="truncate opacity-90">
                              {apt.services?.map(s => s.service?.name).join(', ')}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Appointment Detail Dialog */}
      <Dialog open={!!selectedAppointment} onOpenChange={() => setSelectedAppointment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detalle de Cita</DialogTitle>
          </DialogHeader>
          
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{selectedAppointment.client_name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {selectedAppointment.client_phone}
                  </div>
                </div>
                <Badge className={cn("text-white", statusColors[selectedAppointment.status])}>
                  {statusLabels[selectedAppointment.status]}
                </Badge>
              </div>
              
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fecha:</span>
                  <span>{format(new Date(selectedAppointment.appointment_date), "d 'de' MMMM, yyyy", { locale: es })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hora:</span>
                  <span>{selectedAppointment.start_time.substring(0, 5)} - {selectedAppointment.end_time.substring(0, 5)}</span>
                </div>
                {selectedAppointment.barber?.user && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Barbero:</span>
                    <span>{selectedAppointment.barber.user.full_name}</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-2">
                  <span className="text-muted-foreground">Servicios:</span>
                </div>
                {selectedAppointment.services?.map((s, i) => (
                  <div key={i} className="flex justify-between pl-4">
                    <span>{s.service?.name}</span>
                    <span>{formatPrice(Number(s.price_at_booking))}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t pt-2 font-bold">
                  <span>Total:</span>
                  <span>{formatPrice(Number(selectedAppointment.total_price))}</span>
                </div>
              </div>
              
              {selectedAppointment.notes && (
                <div className="rounded-lg bg-muted p-3 text-sm">
                  <span className="font-medium">Notas: </span>
                  {selectedAppointment.notes}
                </div>
              )}
              
              {(selectedAppointment.status === 'pending' || selectedAppointment.status === 'confirmed') && (
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => handleAction(selectedAppointment.id, 'complete')}
                    disabled={actionLoading}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Completar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleWhatsApp(selectedAppointment.client_phone, selectedAppointment.client_name)}
                  >
                    <Phone className="h-4 w-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleAction(selectedAppointment.id, 'no-show')}>
                        <Ban className="mr-2 h-4 w-4 text-red-600" />
                        Marcar no asistió
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAction(selectedAppointment.id, 'cancel')}>
                        <XCircle className="mr-2 h-4 w-4" />
                        Cancelar cita
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
