'use client';

import { useState } from 'react';
import { format, isToday, isTomorrow, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  DollarSign, 
  Users,
  Phone,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ExternalLink,
  MoreVertical,
  Scissors,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { completeAppointment } from '@/app/actions/admin';
import { useRouter } from 'next/navigation';

type ViewMode = 'day' | 'week' | 'month';

interface DashboardClientProps {
  tenantId: string;
  appointments: any[];
  barbers: any[];
  services: any[];
  metrics: {
    todayIncome: number;
    todayAppointments: number;
    pendingAppointments: number;
  };
}

export function DashboardClient({ tenantId, appointments, barbers, services, metrics }: DashboardClientProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const router = useRouter();

  const handleComplete = async (appointmentId: string) => {
    setIsProcessing(appointmentId);
    const result = await completeAppointment(appointmentId, tenantId);
    setIsProcessing(null);
    if (result.success) {
      // Refresh the page data
      router.refresh();
    } else {
      alert('Error: ' + result.error);
    }
  };

  const getBarber = (barberId: string) => {
    return barbers.find((b) => b.id === barberId) || null;
  };

  const getServiceNames = (appointmentServices: any[]) => {
    if (!appointmentServices) return '';
    return appointmentServices
      .map((as) => as.service?.name)
      .filter(Boolean)
      .join(', ');
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
      confirmed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
      completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
      'no-show': 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    const labels: Record<string, string> = {
      pending: 'Por Confirmar',
      confirmed: 'Confirmada',
      completed: 'Completada',
      cancelled: 'Cancelada',
      'no-show': 'No asistió',
    };
    return (
      <span className={cn('text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full border backdrop-blur-md', styles[status] || styles.pending)}>
        {labels[status] || status}
      </span>
    );
  };

  const getPaymentBadge = (status: string) => {
    const styles: Record<string, string> = {
      unpaid: 'text-zinc-500',
      partial: 'text-amber-400',
      paid: 'text-emerald-400',
    };
    const labels: Record<string, string> = {
      unpaid: 'Sin pagar',
      partial: 'Parcial',
      paid: 'Pagado',
    };
    return (
      <span className={cn('text-xs font-bold tracking-wide uppercase', styles[status] || styles.unpaid)}>
        {labels[status] || status}
      </span>
    );
  };

  const filteredAppointments = appointments.filter((apt) => {
    // apt.appointment_date is string 'YYYY-MM-DD'
    const aptDate = parseISO(apt.appointment_date);
    if (viewMode === 'day') return isSameDay(aptDate, selectedDate);
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return aptDate >= weekStart && aptDate <= weekEnd;
  });

  const navigateDate = (direction: 'prev' | 'next') => {
    const days = viewMode === 'week' ? 7 : 1;
    setSelectedDate((d) => addDays(d, direction === 'next' ? days : -days));
  };

  const getDateLabel = () => {
    if (viewMode === 'day') {
      if (isToday(selectedDate)) return 'Hoy';
      if (isTomorrow(selectedDate)) return 'Mañana';
      return format(selectedDate, "EEEE d 'de' MMMM", { locale: es });
    }
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    return `${format(weekStart, 'd MMM', { locale: es })} - ${format(weekEnd, 'd MMM yyyy', { locale: es })}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 p-4 lg:p-8 font-sans selection:bg-emerald-500/30">
      {/* Header Premium */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
            <span className="text-emerald-500 text-xs font-bold tracking-widest uppercase">En Operación</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-500">
            Tablero de Control
          </h1>
          <p className="text-zinc-400 mt-2 text-lg">Métricas y flujo de trabajo para {getDateLabel().toLowerCase()}</p>
        </div>
        
        <div className="flex items-center gap-3 bg-[#18181b]/50 p-1.5 rounded-2xl border border-white/5 backdrop-blur-xl shadow-xl">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedDate(new Date())}
            className="text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            Hoy
          </Button>
          <div className="h-4 w-px bg-white/10 mx-1" />
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setViewMode('day')}
            className={cn("rounded-xl transition-all", viewMode === 'day' ? "bg-white/10 text-white shadow-sm" : "text-zinc-400 hover:text-white hover:bg-white/5")}
          >
            Día
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setViewMode('week')}
            className={cn("rounded-xl transition-all", viewMode === 'week' ? "bg-white/10 text-white shadow-sm" : "text-zinc-400 hover:text-white hover:bg-white/5")}
          >
            Semana
          </Button>
        </div>
      </div>

      {/* Pending Alert */}
      {metrics.pendingAppointments > 0 && (
        <div className="mb-8 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all hover:bg-amber-500/15 group">
          <div className="h-12 w-12 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <AlertCircle className="h-6 w-6 text-amber-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-amber-400 font-bold text-lg">Tienes {metrics.pendingAppointments} citas por confirmar</h3>
            <p className="text-amber-400/80 text-sm mt-1">
              Asegura tu agenda validando estas reservas lo antes posible.
            </p>
          </div>
          <Button className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-amber-950 font-black rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all">
            Gestionar <ExternalLink className="h-4 w-4 ml-2" />
          </Button>
        </div>
      )}

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Metric 1 */}
        <Card className="bg-[#18181b]/80 border-white/5 backdrop-blur-xl rounded-[2rem] p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] group overflow-hidden relative">
          <div className="absolute -right-6 -top-6 h-32 w-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-500" />
          <div className="flex items-start justify-between mb-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <DollarSign className="h-7 w-7 text-emerald-400" />
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-500/50" />
          </div>
          <div>
            <p className="text-zinc-400 text-sm font-semibold uppercase tracking-wider mb-1">Ingresos de Hoy</p>
            <h3 className="text-5xl font-black text-white tracking-tighter">${metrics.todayIncome}</h3>
          </div>
        </Card>

        {/* Metric 2 */}
        <Card className="bg-[#18181b]/80 border-white/5 backdrop-blur-xl rounded-[2rem] p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] group overflow-hidden relative">
          <div className="absolute -right-6 -top-6 h-32 w-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500" />
          <div className="flex items-start justify-between mb-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-500/5 border border-blue-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.15)]">
              <CalendarIcon className="h-7 w-7 text-blue-400" />
            </div>
          </div>
          <div>
            <p className="text-zinc-400 text-sm font-semibold uppercase tracking-wider mb-1">Citas Hoy</p>
            <h3 className="text-5xl font-black text-white tracking-tighter">{metrics.todayAppointments}</h3>
          </div>
        </Card>

        {/* Metric 3 */}
        <Card className="bg-[#18181b]/80 border-white/5 backdrop-blur-xl rounded-[2rem] p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] group overflow-hidden relative">
          <div className="absolute -right-6 -top-6 h-32 w-32 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-all duration-500" />
          <div className="flex items-start justify-between mb-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.15)]">
              <Clock className="h-7 w-7 text-amber-400" />
            </div>
          </div>
          <div>
            <p className="text-zinc-400 text-sm font-semibold uppercase tracking-wider mb-1">Pendientes</p>
            <h3 className="text-5xl font-black text-white tracking-tighter">{metrics.pendingAppointments}</h3>
          </div>
        </Card>

        {/* Metric 4 */}
        <Card className="bg-[#18181b]/80 border-white/5 backdrop-blur-xl rounded-[2rem] p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] group overflow-hidden relative">
          <div className="absolute -right-6 -top-6 h-32 w-32 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-all duration-500" />
          <div className="flex items-start justify-between mb-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.15)]">
              <Users className="h-7 w-7 text-purple-400" />
            </div>
          </div>
          <div>
            <p className="text-zinc-400 text-sm font-semibold uppercase tracking-wider mb-1">Staff Activo</p>
            <div className="flex items-center gap-3 mt-1">
              <h3 className="text-5xl font-black text-white tracking-tighter">{barbers.filter((b) => b.is_active).length}</h3>
              <div className="flex -space-x-3 ml-2">
                {barbers.filter(b => b.is_active).slice(0,3).map((barber) => (
                  <Avatar key={barber.id} className="h-10 w-10 border-2 border-[#18181b] shadow-lg hover:-translate-y-1 transition-transform cursor-pointer">
                    <AvatarFallback className="bg-gradient-to-br from-zinc-700 to-zinc-900 text-xs font-bold">{barber.user?.full_name?.substring(0,2).toUpperCase() || 'BR'}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Agenda Section */}
      <Card className="bg-[#18181b]/40 border-white/5 backdrop-blur-2xl rounded-[2rem] p-4 md:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent blur-md" />
        
        {/* Agenda Header */}
        <div className="flex items-center justify-between mb-10 px-2 md:px-0">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => navigateDate('prev')} className="rounded-2xl h-12 w-12 bg-zinc-900/50 border-white/10 hover:bg-white/10 hover:text-white transition-all">
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <h2 className="text-3xl font-black capitalize text-white tracking-tight">{getDateLabel()}</h2>
            <Button variant="outline" size="icon" onClick={() => navigateDate('next')} className="rounded-2xl h-12 w-12 bg-zinc-900/50 border-white/10 hover:bg-white/10 hover:text-white transition-all">
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Appointments Visual Timeline */}
        <div className="space-y-6 px-2 md:px-0">
          {filteredAppointments.length === 0 ? (
            <div className="py-24 text-center flex flex-col items-center justify-center bg-zinc-900/30 rounded-3xl border border-white/5 border-dashed">
              <div className="h-28 w-28 rounded-full bg-zinc-900/80 border border-white/5 flex items-center justify-center mb-6 shadow-inner">
                <Scissors className="h-12 w-12 text-zinc-600" />
              </div>
              <h3 className="text-3xl font-black text-white mb-3 tracking-tight">Agenda Libre</h3>
              <p className="text-zinc-500 text-lg max-w-md">No hay citas programadas para este momento. Tiempo ideal para afilar las navajas o tomar un café.</p>
            </div>
          ) : (
            filteredAppointments
              .sort((a, b) => a.start_time.localeCompare(b.start_time))
              .map((appointment) => {
                const barberUser = getBarber(appointment.barber_id)?.user;
                
                return (
                  <div key={appointment.id} className="group relative flex items-stretch gap-6 md:gap-8 rounded-3xl transition-colors duration-300">
                    {/* Visual Timeline Connector */}
                    <div className="flex flex-col items-center min-w-[90px] pt-4">
                      <div className="text-xl font-black text-white tracking-tighter">{appointment.start_time.substring(0, 5)}</div>
                      <div className="text-sm font-semibold text-zinc-500 mb-4">{appointment.end_time.substring(0, 5)}</div>
                      <div className="flex-1 w-1 bg-gradient-to-b from-white/10 to-transparent group-hover:from-emerald-500/50 transition-colors duration-500 rounded-full" />
                    </div>

                    {/* Appointment Card */}
                    <div className="flex-1 bg-zinc-900/40 border border-white/5 rounded-3xl p-6 hover:border-white/20 hover:bg-zinc-800/60 hover:shadow-[0_10px_40px_rgba(0,0,0,0.5)] transition-all duration-300 relative overflow-hidden">
                      {/* Status Glow Border */}
                      {appointment.status === 'pending' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]" />}
                      {appointment.status === 'confirmed' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />}
                      
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                        <div className="flex items-center gap-5">
                          <Avatar className="h-16 w-16 border-2 border-white/10 shadow-2xl">
                            <AvatarFallback className="bg-gradient-to-br from-zinc-800 to-black text-white text-lg font-black">
                              {appointment.client_name?.substring(0, 2).toUpperCase() || 'CL'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="text-2xl font-black text-white flex items-center gap-3 tracking-tight">
                              {appointment.client_name}
                              {getStatusBadge(appointment.status)}
                            </h3>
                            <p className="text-zinc-400 font-medium mt-1 text-lg">
                              {getServiceNames(appointment.appointment_services)}
                            </p>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {(appointment.status === 'pending' || appointment.status === 'confirmed') && (
                            <Button 
                              size="sm" 
                              variant="default" 
                              className="rounded-2xl h-10 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                              onClick={() => handleComplete(appointment.id)}
                              disabled={isProcessing === appointment.id}
                            >
                              {isProcessing === appointment.id ? 'Procesando...' : (
                                <>
                                  <CheckCircle2 className="h-4 w-4 mr-2" />
                                  Completar
                                </>
                              )}
                            </Button>
                          )}
                          <Button size="icon" variant="ghost" className="rounded-2xl h-10 w-10 bg-white/5 text-zinc-300 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all" onClick={() => window.open(`https://wa.me/${appointment.client_phone?.replace(/\D/g, '')}`, '_blank')}>
                            <Phone className="h-5 w-5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="rounded-2xl h-10 w-10 bg-white/5 text-zinc-300 hover:text-white hover:bg-white/10 transition-all">
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>

                      {/* Footer Details */}
                      <div className="flex items-center justify-between pt-5 border-t border-white/5">
                        <div className="flex items-center gap-3 bg-black/40 px-4 py-2 rounded-2xl border border-white/5">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="bg-emerald-500/20 text-emerald-400 text-xs font-black">
                              {barberUser?.full_name?.substring(0,2).toUpperCase() || 'BR'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-bold text-zinc-300 tracking-wide uppercase">{barberUser?.full_name || 'Barbero'}</span>
                        </div>
                        <div className="flex items-center gap-4 bg-black/40 px-5 py-2.5 rounded-2xl border border-white/5">
                          <DollarSign className="h-5 w-5 text-emerald-500" />
                          <span className="font-black text-white text-lg">${appointment.total_price}</span>
                          <div className="w-px h-5 bg-white/20 mx-1" />
                          {getPaymentBadge(appointment.payment_status)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </Card>
    </div>
  );
}
