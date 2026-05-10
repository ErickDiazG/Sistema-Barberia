'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { mockTenant, mockBarbers, mockServices, mockUsers, generateTimeSlots, getBookedSlots } from '@/lib/mock-data';
import type { BarberProfile, Service, BookingStep, TimeSlot } from '@/lib/types-erick';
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
  User,
  Mail,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const STEPS = ['Barbero', 'Servicios', 'Fecha y Hora', 'Datos', 'Pago'];

export default function BookingBoothPage() {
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

  // Generate next 14 days for date selection
  const availableDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = 0; i < 14; i++) {
      dates.push(addDays(new Date(), i));
    }
    return dates;
  }, []);

  // Get time slots for selected barber and date
  const timeSlots = useMemo(() => {
    if (!booking.barber || !booking.date) return [];
    const bookedSlots = getBookedSlots(booking.barber.id, booking.date);
    return generateTimeSlots(booking.date, booking.barber.id, bookedSlots);
  }, [booking.barber, booking.date]);

  // Calculate total price and duration
  const totals = useMemo(() => {
    const price = booking.services.reduce((sum, s) => sum + s.price, 0);
    const duration = booking.services.reduce((sum, s) => sum + s.duration, 0);
    return { price, duration };
  }, [booking.services]);

  const handleSelectBarber = (barber: BarberProfile) => {
    setBooking((prev) => ({ ...prev, barber, date: null, timeSlot: null }));
    setCurrentStep(1);
  };

  const handleToggleService = (service: Service) => {
    setBooking((prev) => {
      const exists = prev.services.find((s) => s.id === service.id);
      if (exists) {
        return { ...prev, services: prev.services.filter((s) => s.id !== service.id) };
      }
      return { ...prev, services: [...prev.services, service] };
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

  const handlePayment = (method: 'online' | 'cash') => {
    // Simulate booking completion
    setIsComplete(true);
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

  const getBarberName = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId);
    return user?.name || 'Barbero';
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
              <span className="font-medium">{booking.barber && getBarberName(booking.barber.userId)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Servicios:</span>
              <span className="font-medium">{booking.services.map((s) => s.name).join(', ')}</span>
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
              <span className="font-bold text-primary">${totals.price} MXN</span>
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
        background: `linear-gradient(to bottom, ${mockTenant.primaryColor}10, transparent)`,
      }}
    >
      {/* Header with tenant branding */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link href="/" className="flex items-center gap-3 cursor-pointer">
            <div 
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: mockTenant.primaryColor }}
            >
              <Scissors className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">{mockTenant.name}</h1>
              <p className="text-xs text-muted-foreground">{mockTenant.address}</p>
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
              <p className="text-muted-foreground mb-6">Selecciona al profesional que te atendera</p>
              <div className="grid gap-4">
                {mockBarbers.filter((b) => b.isActive).map((barber) => (
                  <Card
                    key={barber.id}
                    className={cn(
                      'p-4 cursor-pointer transition-all hover:shadow-md',
                      booking.barber?.id === barber.id && 'ring-2 ring-primary'
                    )}
                    onClick={() => handleSelectBarber(barber)}
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={barber.photo || '/placeholder.png'}
                        alt={getBarberName(barber.userId)}
                        className="h-16 w-16 rounded-full object-cover"
                        crossOrigin="anonymous"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{getBarberName(barber.userId)}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">{barber.bio}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-4 w-4 fill-primary text-primary" />
                          <span className="text-sm font-medium">{barber.rating}</span>
                          <span className="text-sm text-muted-foreground">
                            ({barber.totalReviews} resenas)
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
                {mockServices.filter((s) => s.isActive).map((service) => {
                  const isSelected = booking.services.some((s) => s.id === service.id);
                  return (
                    <Card
                      key={service.id}
                      className={cn(
                        'p-4 cursor-pointer transition-all hover:shadow-md',
                        isSelected && 'ring-2 ring-primary bg-primary/5'
                      )}
                      onClick={() => handleToggleService(service)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold">{service.name}</h3>
                          <p className="text-sm text-muted-foreground">{service.description}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {service.duration} min
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-bold text-lg">${service.price}</span>
                          <div
                            className={cn(
                              'h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors',
                              isSelected
                                ? 'bg-primary border-primary'
                                : 'border-muted-foreground/30'
                            )}
                          >
                            {isSelected && <Check className="h-4 w-4 text-primary-foreground" />}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
              {booking.services.length > 0 && (
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Servicios seleccionados:</span>
                    <span>{booking.services.length}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Duracion total:</span>
                    <span>{totals.duration} minutos</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-border">
                    <span>Total:</span>
                    <span className="text-primary">${totals.price} MXN</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Select Date and Time */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Elige Fecha y Hora</h2>
              <p className="text-muted-foreground mb-6">Selecciona cuando quieres tu cita</p>
              
              {/* Date Selection */}
              <div className="mb-6">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Fecha
                </h3>
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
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
                          'flex-shrink-0 w-16 py-3 rounded-lg border transition-all text-center',
                          isSelected
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card border-border hover:border-primary'
                        )}
                      >
                        <div className="text-xs uppercase">{dayName}</div>
                        <div className="text-xl font-bold">{dayNum}</div>
                        <div className="text-xs">{month}</div>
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
                  {timeSlots.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No hay horarios disponibles para este dia. Intenta con otra fecha.
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot.time}
                          onClick={() => slot.available && handleSelectTime(slot.time)}
                          disabled={!slot.available}
                          className={cn(
                            'py-2 px-3 rounded-lg border text-sm font-medium transition-all',
                            booking.timeSlot === slot.time
                              ? 'bg-primary text-primary-foreground border-primary'
                              : slot.available
                              ? 'bg-card border-border hover:border-primary'
                              : 'bg-muted text-muted-foreground border-transparent cursor-not-allowed line-through'
                          )}
                        >
                          {slot.time}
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
                    <User className="h-4 w-4" />
                    Nombre completo *
                  </label>
                  <Input
                    value={clientForm.name}
                    onChange={(e) => setClientForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Tu nombre"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Telefono (WhatsApp) *
                  </label>
                  <Input
                    type="tel"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+52 55 1234 5678"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Te enviaremos confirmacion y recordatorios por WhatsApp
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
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Payment */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Metodo de Pago</h2>
              <p className="text-muted-foreground mb-6">Elige como quieres pagar tu servicio</p>
              
              {/* Summary */}
              <Card className="p-4 mb-6">
                <h3 className="font-medium mb-3">Resumen de tu Reserva</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Barbero:</span>
                    <span>{booking.barber && getBarberName(booking.barber.userId)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Servicios:</span>
                    <span>{booking.services.map((s) => s.name).join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fecha:</span>
                    <span>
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
                    <span className="text-primary">${totals.price} MXN</span>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4">
                <Card
                  className="p-4 cursor-pointer hover:shadow-md transition-all hover:ring-2 hover:ring-primary"
                  onClick={() => handlePayment('online')}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Pagar Ahora</h3>
                      <p className="text-sm text-muted-foreground">
                        Confirma tu cita al instante con tarjeta o transferencia
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full">
                        <Check className="h-3 w-3" />
                        Confirmacion inmediata
                      </span>
                    </div>
                  </div>
                </Card>

                <Card
                  className="p-4 cursor-pointer hover:shadow-md transition-all hover:ring-2 hover:ring-primary"
                  onClick={() => handlePayment('cash')}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                      <Banknote className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Pagar en el Local</h3>
                      <p className="text-sm text-muted-foreground">
                        Tu cita quedara pendiente hasta que el barbero confirme
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-1 rounded-full">
                        <Clock className="h-3 w-3" />
                        Requiere confirmacion
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        {currentStep < 4 && (
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Atras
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
