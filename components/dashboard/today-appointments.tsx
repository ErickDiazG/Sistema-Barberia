'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { 
  Phone, 
  MoreVertical, 
  CheckCircle2, 
  XCircle, 
  Ban,
  Clock,
  User
} from 'lucide-react'
import { updateAppointmentStatus, cancelAppointment } from '@/app/actions/dashboard'
import type { AppointmentWithDetails } from '@/app/actions/dashboard'
import { useRouter } from 'next/navigation'

interface TodayAppointmentsProps {
  appointments: AppointmentWithDetails[]
  currency: string
  isOwner: boolean
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
  'no-show': 'bg-red-100 text-red-800',
}

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
  'no-show': 'No asistió',
}

export function TodayAppointments({ appointments, currency, isOwner }: TodayAppointmentsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  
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
    setLoading(appointmentId)
    
    try {
      if (action === 'complete') {
        await updateAppointmentStatus(appointmentId, 'completed', 'paid')
      } else if (action === 'cancel') {
        await cancelAppointment(appointmentId)
      } else if (action === 'no-show') {
        await updateAppointmentStatus(appointmentId, 'no-show')
      }
      router.refresh()
    } catch (error) {
      console.error('Error updating appointment:', error)
    } finally {
      setLoading(null)
    }
  }
  
  const handleWhatsApp = (phone: string, clientName: string) => {
    const message = encodeURIComponent(`Hola ${clientName}, te recordamos tu cita de hoy.`)
    window.open(`https://wa.me/52${phone}?text=${message}`, '_blank')
  }
  
  const activeAppointments = appointments.filter(
    a => a.status === 'pending' || a.status === 'confirmed'
  )
  const completedAppointments = appointments.filter(
    a => a.status === 'completed' || a.status === 'cancelled' || a.status === 'no-show'
  )
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Citas Activas ({activeAppointments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeAppointments.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No hay citas activas para hoy
            </div>
          ) : (
            <div className="space-y-4">
              {activeAppointments.map((appointment) => (
                <div 
                  key={appointment.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {appointment.start_time.substring(0, 5)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        - {appointment.end_time.substring(0, 5)}
                      </div>
                    </div>
                    
                    <div className="border-l pl-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{appointment.client_name}</span>
                        <Badge className={statusColors[appointment.status]}>
                          {statusLabels[appointment.status]}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {appointment.client_phone}
                      </div>
                      {isOwner && appointment.barber?.user && (
                        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="h-3 w-3" />
                          {appointment.barber.user.full_name}
                        </div>
                      )}
                      <div className="mt-1 text-sm">
                        {appointment.services?.map(s => s.service?.name).join(', ')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="font-bold">
                      {formatPrice(Number(appointment.total_price))}
                    </span>
                    
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleWhatsApp(appointment.client_phone, appointment.client_name)}
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" disabled={loading === appointment.id}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleAction(appointment.id, 'complete')}>
                          <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                          Marcar completada
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleAction(appointment.id, 'no-show')}>
                          <Ban className="mr-2 h-4 w-4 text-red-600" />
                          No asistió
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleAction(appointment.id, 'cancel')}>
                          <XCircle className="mr-2 h-4 w-4" />
                          Cancelar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      {completedAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="h-5 w-5" />
              Historial de Hoy ({completedAppointments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {completedAppointments.map((appointment) => (
                <div 
                  key={appointment.id}
                  className="flex items-center justify-between rounded-lg border border-dashed p-3 opacity-60"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-sm font-medium">
                      {appointment.start_time.substring(0, 5)}
                    </div>
                    <div>
                      <span className="font-medium">{appointment.client_name}</span>
                      <Badge className={`ml-2 ${statusColors[appointment.status]}`}>
                        {statusLabels[appointment.status]}
                      </Badge>
                    </div>
                  </div>
                  <span className="text-sm">
                    {formatPrice(Number(appointment.total_price))}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
