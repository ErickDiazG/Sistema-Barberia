'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import type { Tenant, BarberProfile, Service, User } from '@/lib/types';
import { format, addDays, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  Star, 
  Clock, 
  Check, 
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Banknote,
  Scissors,
  Phone,
  User as UserIcon,
  Mail,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { getAvailableSlots, createAppointment } from '@/app/actions/booking';

const STEPS = ['Barbero', 'Servicios', 'Fecha y Hora', 'Datos', 'Pago'];

interface BookingStep {
  barber: (BarberProfile & { user?: User }) | null;
  services: Service[];
  date: Date | null;
  timeSlot: string | null;
  clientInfo: { name: string; phone: string; email: string } | null;
}

interface BookingBoothClientProps {
  tenant: Tenant;
  barbers: (BarberProfile & { user?: User })[];
  services: Service[];
}

export function BookingBoothClient({ tenant, barbers, services }: BookingBoothClientProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [booking, setBooking] = useState<BookingStep>({
    barber: null,
    services: [],
    date: null,
    timeSlot: null,
    clientInfo: null,
  });
  const [clientForm, setClientForm] = useState({
    name: '',
    phone: '',
    email: '',
  });
  const [isComplete, setIsComplete] = useState(false);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate next 14 days for date selection
  const availableDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = 0; i < 14; i++) {
      dates.push(addDays(new Date(), i));
    }
    return dates;
  }, []);

  // Fetch time slots when barber and date change
  useEffect(() => {
    async function fetchSlots() {
      if (!booking.barber || !booking.date) {
        setTimeSlots([]);
        return;
      }
      
      setIsLoadingSlots(true);
      const totalDuration = booking.services.reduce((sum, s) => sum + (s.duration_minutes || 30), 0);
      const dateStr = format(booking.date, 'yyyy-MM-dd');
      
      try {
        const slots = await getAvailableSlots(
          booking.barber.id, 
          dateStr, 
          totalDuration,
          tenant.simultaneous_slots || 1
        );
        setTimeSlots(slots);
      } catch (err) {
        console.error('Error fetching slots', err);
        setTimeSlots([]);
      } finally {
        setIsLoadingSlots(false);
      }
    }
    
    fetchSlots();
  }, [booking.barber, booking.date, booking.services, tenant.simultaneous_slots]);

  // Calculate total price and duration
  const totals = useMemo(() => {
    const price = booking.services.reduce((sum, s) => sum + Number(s.price), 0);
    const duration = booking.services.reduce((sum, s) => sum + (s.duration_minutes || 30), 0);
    return { price, duration };
  }, [booking.services]);

  const handleSelectBarber = (barber: BarberProfile & { user?: User }) => {
    setBooking((prev) => ({ ...prev, barber, date: null, timeSlot: null }));
    setCurrentStep(1);
  };

  const handleToggleService = (service: Service) => {
    setBooking((prev) => {
      const exists = prev.services.find((s) => s.id === service.id);
      if (exists) {
        return { ...prev, services: prev.services.filter((s) => s.id !== service.id), timeSlot: null };
      }
      return { ...prev, services: [...prev.services, service], timeSlot: null };
    });
  };

  const handleSelectDate = (date: Date) => {
    setBooking((prev) => ({ ...prev, date, timeSlot: null }));
  };

  const handleSelectTime = (time: string) => {
    setBooking((prev) => ({ ...prev, timeSlot: time }));
  };

  const handleClientSubmit = () => {
    if (clientForm.name && clientForm.phone) {
      setBooking((prev) => ({ ...prev, clientInfo: clientForm }));
      setCurrentStep(4);
    }
  };

  const handlePayment = async (method: 'online' | 'cash') => {
    if (!booking.barber || !booking.date || !booking.timeSlot || !booking.clientInfo) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      const result = await createAppointment({
        tenantId: tenant.id,
        barberId: booking.barber.id,
        clientName: booking.clientInfo.name,
        clientPhone: booking.clientInfo.phone,
        date: format(booking.date, 'yyyy-MM-dd'),
        startTime: booking.timeSlot,
        services: booking.services,
        notes: booking.clientInfo.email ? `Email: ${booking.clientInfo.email}` : undefined,
        paymentMethod: method === 'cash' ? 'cash' : 'stripe'
      });
      
      if (result.success) {
        setIsComplete(true);
      } else {
        setError(result.error || 'Ocurrió un error al procesar tu cita.');
      }
    } catch (err) {
      setError('Error de conexión. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return !!booking.barber;
      case 1: return booking.services.length > 0;
      case 2: return !!booking.date && !!booking.timeSlot;
      case 3: return !!clientForm.name && !!clientForm.phone;
      default: return false;
    }
  };

  const getBarberName = (barber: BarberProfile & { user?: User }) => {
    return barber.user?.full_name || barber.user?.email || 'Barbero';
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Reserva Confirmada</h1>
          <p className="text-muted-foreground mb-6">
            Tu cita ha sido agendada exitosamente. Te enviaremos un recordatorio por WhatsApp.
          </p>
          <div className="bg-muted rounded-lg p-4 text-left space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Barbero:</span>
              <span className="font-medium">{booking.barber && getBarberName(booking.barber)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Servicios:</span>
              <span className="font-medium text-right ml-4">{booking.services.map((s) => s.name).join(', ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fecha:</span>
              <span className="font-medium">
                {booking.date && format(booking.date, "EEEE d 'de' MMMM", { locale: es })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hora:</span>
              <span className="font-medium">{booking.timeSlot}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 mt-2">
              <span className="text-muted-foreground">Total:</span>
              <span className="font-bold text-primary">${totals.price} {tenant.currency}</span>
            </div>
          </div>
          <Button onClick={() => window.location.reload()} variant="outline" className="w-full">
            Hacer otra reserva
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(to bottom, ${tenant.primary_color}10, transparent)`,
      }}
    >
      {/* Header with tenant branding */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link href={`/${tenant.slug}`} className="flex items-center gap-3 cursor-pointer">
            <div 
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: tenant.primary_color }}
            >
              <Scissors className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">{tenant.name}</h1>
              <p className="text-xs text-muted-foreground line-clamp-1">{tenant.address || 'Reserva tu cita'}</p>
            </div>
          </Link>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((step, index) => (
            <div key={step} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                    index < currentStep
                      ? 'bg-primary text-primary-foreground'
                      : index === currentStep
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                  style={index <= currentStep ? { backgroundColor: tenant.primary_color } : {}}
                >
                  {index < currentStep ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <span className="text-xs mt-1 hidden sm:block text-muted-foreground">{step}</span>
              </div>
              {index < STEPS.length - 1 && (
                 <div 
                 className={cn(
                   'w-8 sm:w-16 h-0.5 mx-1',
                   index < currentStep ? 'bg-primary' : 'bg-muted'
                 )}
                 style={index < currentStep ? { backgroundColor: tenant.primary_color } : {}}
               />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="min-h-[400px]">
          {/* Step 1: Select Barber */}
          {currentStep === 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Elige tu Barbero</h2>
              <p className="text-muted-foreground mb-6">Selecciona al profesional que te atenderá</p>
              <div className="grid gap-4">
                {barbers.length === 0 && (
                  <p className="text-muted-foreground">No hay barberos disponibles en este momento.</p>
                )}
                {barbers.map((barber) => (
                  <Card
                    key={barber.id}
                    className={cn(
                      'p-4 cursor-pointer transition-all hover:shadow-md',
                      booking.barber?.id === barber.id && 'ring-2'
                    )}
                    style={booking.barber?.id === barber.id ? { '--tw-ring-color': tenant.primary_color } as React.CSSProperties : {}}
                    onClick={() => handleSelectBarber(barber)}
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={barber.photo_url || '/placeholder.png'}
                        alt={getBarberName(barber)}
                        className="h-16 w-16 rounded-full object-cover bg-muted"
                        crossOrigin="anonymous"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{getBarberName(barber)}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">{barber.bio || 'Profesional de BarberFlow'}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-4 w-4" style={{ fill: tenant.primary_color, color: tenant.primary_color }} />
                          <span className="text-sm font-medium">{barber.average_rating || 5.0}</span>
                          <span className="text-sm text-muted-foreground">
                            ({barber.total_reviews || 0} reseñas)
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select Services */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Selecciona Servicios</h2>
              <p className="text-muted-foreground mb-6">Puedes elegir uno o varios servicios</p>
              <div className="grid gap-3">
                {services.length === 0 && (
                  <p className="text-muted-foreground">No hay servicios configurados.</p>
                )}
                {services.map((service) => {
                  const isSelected = booking.services.some((s) => s.id === service.id);
                  return (
                    <Card
                      key={service.id}
                      className={cn(
                        'p-4 cursor-pointer transition-all hover:shadow-md',
                        isSelected && 'ring-2 bg-opacity-5'
                      )}
                      style={isSelected ? { '--tw-ring-color': tenant.primary_color, backgroundColor: `${tenant.primary_color}10` } as React.CSSProperties : {}}
                      onClick={() => handleToggleService(service)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 pr-4">
                          <h3 className="font-semibold">{service.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{service.description}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {service.duration_minutes} min
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-bold text-lg">${Number(service.price)}</span>
                          <div
                            className={cn(
                              'h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors',
                              isSelected ? 'border-transparent' : 'border-muted-foreground/30'
                            )}
                            style={isSelected ? { backgroundColor: tenant.primary_color } : {}}
                          >
                            {isSelected && <Check className="h-4 w-4 text-white" />}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
              {booking.services.length > 0 && (
                <div className="mt-6 p-4 bg-muted rounded-lg border">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Servicios seleccionados:</span>
                    <span>{booking.services.length}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Duración estimada:</span>
                    <span>{totals.duration} minutos</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-border">
                    <span>Total:</span>
                    <span style={{ color: tenant.primary_color }}>${totals.price} {tenant.currency}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Select Date and Time */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Elige Fecha y Hora</h2>
              <p className="text-muted-foreground mb-6">Selecciona cuándo quieres tu cita</p>
              
              {/* Date Selection */}
              <div className="mb-6">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Fecha
                </h3>
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
                  {availableDates.map((date) => {
                    const isSelected = booking.date && isSameDay(date, booking.date);
                    const dayName = format(date, 'EEE', { locale: es });
                    const dayNum = format(date, 'd');
                    const month = format(date, 'MMM', { locale: es });
                    return (
                      <button
                        key={date.toISOString()}
                        onClick={() => handleSelectDate(date)}
                        className={cn(
                          'snap-start flex-shrink-0 w-16 py-3 rounded-lg border transition-all text-center',
                          isSelected ? 'text-white' : 'bg-card border-border hover:border-primary'
                        )}
                        style={isSelected ? { backgroundColor: tenant.primary_color, borderColor: tenant.primary_color } : {}}
                      >
                        <div className="text-xs uppercase opacity-80">{dayName}</div>
                        <div className="text-xl font-bold my-0.5">{dayNum}</div>
                        <div className="text-xs opacity-80">{month}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Selection */}
              {booking.date && (
                <div>
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Horario Disponible
                  </h3>
                  {isLoadingSlots ? (
                    <div className="py-8 flex justify-center">
                      <div className="animate-spin h-8 w-8 border-4 border-muted border-t-primary rounded-full" style={{ borderTopColor: tenant.primary_color }}></div>
                    </div>
                  ) : timeSlots.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8 border border-dashed rounded-lg bg-muted/50">
                      El barbero no tiene horarios disponibles para este día.<br/>
                      Intenta seleccionar otra fecha.
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {timeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => handleSelectTime(time)}
                          className={cn(
                            'py-2 px-1 rounded-lg border text-sm font-medium transition-all text-center',
                            booking.timeSlot === time ? 'text-white' : 'bg-card border-border hover:border-primary'
                          )}
                          style={booking.timeSlot === time ? { backgroundColor: tenant.primary_color, borderColor: tenant.primary_color } : {}}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Client Information */}
          {currentStep === 3 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Tus Datos</h2>
              <p className="text-muted-foreground mb-6">Necesitamos tus datos para confirmar la cita</p>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="text-sm font-medium mb-1.5 flex items-center gap-2">
                    <UserIcon className="h-4 w-4" />
                    Nombre completo *
                  </label>
                  <Input
                    value={clientForm.name}
                    onChange={(e) => setClientForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Tu nombre"
                    className="h-12"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Teléfono (WhatsApp) *
                  </label>
                  <Input
                    type="tel"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+52 55 1234 5678"
                    className="h-12"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Te enviaremos la confirmación por WhatsApp
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email (opcional)
                  </label>
                  <Input
                    type="email"
                    value={clientForm.email}
                    onChange={(e) => setClientForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="tu@email.com"
                    className="h-12"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Payment */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Confirmar Reserva</h2>
              <p className="text-muted-foreground mb-6">Revisa tu cita y elige cómo pagar</p>
              
              {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                </div>
              )}
              
              {/* Summary */}
              <Card className="p-4 mb-6">
                <h3 className="font-medium mb-3">Resumen de tu Reserva</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Barbero:</span>
                    <span>{booking.barber && getBarberName(booking.barber)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Servicios:</span>
                    <span className="text-right ml-4">{booking.services.map((s) => s.name).join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fecha:</span>
                    <span className="capitalize">
                      {booking.date && format(booking.date, "EEEE d 'de' MMMM", { locale: es })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hora:</span>
                    <span>{booking.timeSlot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cliente:</span>
                    <span>{booking.clientInfo?.name}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg mt-3 pt-3 border-t border-border">
                    <span>Total a pagar:</span>
                    <span style={{ color: tenant.primary_color }}>${totals.price} {tenant.currency}</span>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4">
                <button
                  disabled={isSubmitting}
                  className="text-left w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => handlePayment('online')}
                >
                  <Card className="p-4 transition-all hover:shadow-md border-2 border-transparent" style={{ '--tw-ring-color': tenant.primary_color } as React.CSSProperties}>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${tenant.primary_color}20` }}>
                        <CreditCard className="h-6 w-6" style={{ color: tenant.primary_color }} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">Pagar Ahora</h3>
                        <p className="text-sm text-muted-foreground">
                          Confirma tu cita al instante con tarjeta
                        </p>
                      </div>
                      <div className="text-right hidden sm:block">
                        <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full">
                          <Check className="h-3 w-3" />
                          Confirmación inmediata
                        </span>
                      </div>
                    </div>
                  </Card>
                </button>

                {tenant.allow_pay_at_location && (
                  <button
                    disabled={isSubmitting}
                    className="text-left w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => handlePayment('cash')}
                  >
                    <Card className="p-4 transition-all hover:shadow-md border-2 border-transparent">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                          <Banknote className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">Pagar en el Local</h3>
                          <p className="text-sm text-muted-foreground">
                            Paga en efectivo al terminar tu servicio
                          </p>
                        </div>
                        <div className="text-right hidden sm:block">
                          <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-1 rounded-full">
                            <Clock className="h-3 w-3" />
                            Requiere aprobación
                          </span>
                        </div>
                      </div>
                    </Card>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        {currentStep < 4 && (
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="outline"
              onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
              disabled={currentStep === 0}
              className="h-12 px-6"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Atrás
            </Button>
            <Button
              onClick={() => {
                if (currentStep === 3) {
                  handleClientSubmit();
                } else {
                  setCurrentStep((s) => s + 1);
                }
              }}
              disabled={!canProceed()}
              className="h-12 px-8 text-white"
              style={canProceed() ? { backgroundColor: tenant.primary_color } : {}}
            >
              Continuar
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
