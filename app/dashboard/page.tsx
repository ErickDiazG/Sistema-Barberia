'use client';

import { useState } from 'react';
import { 
  mockAppointments, 
  mockBarbers, 
  mockServices, 
  mockUsers,
  mockClients,
  getDashboardMetrics
} from '@/lib/mock-data';
import type { Appointment } from '@/lib/types-erick';
import { format, isToday, isTomorrow, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  Users,
  Phone,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type ViewMode = 'day' | 'week' | 'month';

export default function DashboardPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const metrics = getDashboardMetrics();

  const getBarberName = (barberId: string) => {
    const barber = mockBarbers.find((b) => b.id === barberId);
    if (!barber) return 'Barbero';
    const user = mockUsers.find((u) => u.id === barber.userId);
    return user?.name || 'Barbero';
  };

  const getServiceNames = (serviceIds: string[]) => {
    return serviceIds
      .map((id) => mockServices.find((s) => s.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  };

  const getClientName = (clientId: string) => {
    return mockClients[clientId]?.name || 'Cliente';
  };

  const getClientPhone = (clientId: string) => {
    return mockClients[clientId]?.phone || '';
  };

  const getStatusBadge = (appointment: Appointment) => {
    const styles = {
      pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      confirmed: 'bg-green-500/10 text-green-500 border-green-500/20',
      completed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
      'no-show': 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    const labels = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      completed: 'Completada',
      cancelled: 'Cancelada',
      'no-show': 'No asistio',
    };
    return (
      <span className={cn('text-xs px-2 py-0.5 rounded-full border', styles[appointment.status])}>
        {labels[appointment.status]}
      </span>
    );
  };

  const getPaymentBadge = (appointment: Appointment) => {
    const styles = {
      unpaid: 'text-muted-foreground',
      partial: 'text-amber-500',
      paid: 'text-green-500',
    };
    const labels = {
      unpaid: 'Sin pagar',
      partial: 'Parcial',
      paid: 'Pagado',
    };
    return (
      <span className={cn('text-xs font-medium', styles[appointment.paymentStatus])}>
        {labels[appointment.paymentStatus]}
      </span>
    );
  };

  // Filter appointments for the selected date
  const filteredAppointments = mockAppointments.filter((apt) => {
    if (viewMode === 'day') {
      return isSameDay(apt.date, selectedDate);
    }
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return apt.date >= weekStart && apt.date <= weekEnd;
  });

  // Get week days for week view
  const weekDays = eachDayOfInterval({
    start: startOfWeek(selectedDate, { weekStartsOn: 1 }),
    end: endOfWeek(selectedDate, { weekStartsOn: 1 }),
  });

  const navigateDate = (direction: 'prev' | 'next') => {
    const days = viewMode === 'week' ? 7 : 1;
    setSelectedDate((d) => addDays(d, direction === 'next' ? days : -days));
  };

  const getDateLabel = () => {
    if (viewMode === 'day') {
      if (isToday(selectedDate)) return 'Hoy';
      if (isTomorrow(selectedDate)) return 'Manana';
      return format(selectedDate, "EEEE d 'de' MMMM", { locale: es });
    }
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return `${format(weekStart, 'd MMM', { locale: es })} - ${format(weekEnd, 'd MMM yyyy', { locale: es })}`;
  };

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Agenda</h1>
          <p className="text-muted-foreground">Gestiona tus citas del dia</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(new Date())}
          >
            Hoy
          </Button>
          <div className="flex items-center border border-border rounded-lg">
            <Button variant="ghost" size="sm" onClick={() => setViewMode('day')}>
              <span className={cn(viewMode === 'day' && 'text-primary font-semibold')}>Dia</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setViewMode('week')}>
              <span className={cn(viewMode === 'week' && 'text-primary font-semibold')}>Semana</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{metrics.todayAppointments}</p>
              <p className="text-xs text-muted-foreground">Citas hoy</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{metrics.pendingAppointments}</p>
              <p className="text-xs text-muted-foreground">Por confirmar</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">${metrics.todayIncome}</p>
              <p className="text-xs text-muted-foreground">Ingresos hoy</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockBarbers.filter((b) => b.isActive).length}</p>
              <p className="text-xs text-muted-foreground">Barberos activos</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigateDate('prev')}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-lg font-semibold capitalize">{getDateLabel()}</h2>
        <Button variant="ghost" size="icon" onClick={() => navigateDate('next')}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Week View Header */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-7 gap-2 mb-4">
          {weekDays.map((day) => (
            <button
              key={day.toISOString()}
              onClick={() => {
                setSelectedDate(day);
                setViewMode('day');
              }}
              className={cn(
                'p-2 rounded-lg text-center transition-colors',
                isToday(day) && 'bg-primary/10',
                isSameDay(day, selectedDate) && 'ring-2 ring-primary'
              )}
            >
              <div className="text-xs text-muted-foreground uppercase">
                {format(day, 'EEE', { locale: es })}
              </div>
              <div className={cn('text-lg font-semibold', isToday(day) && 'text-primary')}>
                {format(day, 'd')}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Appointments List */}
      <div className="space-y-3">
        {filteredAppointments.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-1">No hay citas</h3>
            <p className="text-sm text-muted-foreground">
              No tienes citas programadas para {viewMode === 'day' ? 'este dia' : 'esta semana'}.
            </p>
          </Card>
        ) : (
          filteredAppointments
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((appointment) => (
              <Card key={appointment.id} className="p-4">
                <div className="flex items-start gap-4">
                  {/* Time */}
                  <div className="text-center min-w-[60px]">
                    <div className="text-lg font-bold">{appointment.startTime}</div>
                    <div className="text-xs text-muted-foreground">{appointment.endTime}</div>
                  </div>

                  {/* Divider */}
                  <div className="w-0.5 h-16 bg-primary rounded-full" />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold truncate">{getClientName(appointment.clientId)}</h3>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {getStatusBadge(appointment)}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {getServiceNames(appointment.serviceIds)}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">
                        Barbero: <span className="text-foreground">{getBarberName(appointment.barberId)}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" />
                        ${appointment.totalAmount} {getPaymentBadge(appointment)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Llamar por WhatsApp"
                      onClick={() => {
                        const phone = getClientPhone(appointment.clientId);
                        if (phone) {
                          window.open(`https://wa.me/${phone.replace(/\D/g, '')}`, '_blank');
                        }
                      }}
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                    {appointment.status === 'pending' && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-green-500" title="Confirmar">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" title="Rechazar">
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    {appointment.status === 'confirmed' && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Marcar completada">
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))
        )}
      </div>

      {/* Pending Alert */}
      {metrics.pendingAppointments > 0 && (
        <Card className="mt-6 p-4 border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <div className="flex-1">
              <p className="font-medium">Tienes {metrics.pendingAppointments} citas por confirmar</p>
              <p className="text-sm text-muted-foreground">
                Revisa y confirma las citas pendientes para que tus clientes reciban la confirmacion.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href="/dashboard/pending">
                Ver pendientes
                <ExternalLink className="h-4 w-4 ml-1" />
              </a>
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
