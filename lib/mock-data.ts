import type {
  Tenant,
  User,
  BarberProfile,
  Service,
  Appointment,
  Review,
  Transaction,
  Blacklist,
  TimeSlot,
} from './types-erick';

// Mock Tenant (Barbershop)
export const mockTenant: Tenant = {
  id: 'tenant-1',
  slug: 'barberia-pro',
  name: 'Barberia PRO',
  logo: '/placeholder-logo.png',
  banner: '/placeholder-banner.jpg',
  primaryColor: '#D4AF37', // Gold
  secondaryColor: '#1a1a1a',
  currency: 'MXN',
  simultaneousSlots: 2,
  phone: '+52 55 1234 5678',
  address: 'Av. Reforma 123, CDMX',
  createdAt: new Date('2024-01-15'),
};

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'user-owner',
    email: 'owner@barberiapro.com',
    name: 'Carlos Martinez',
    phone: '+52 55 1111 1111',
    role: 'OWNER',
    tenantId: 'tenant-1',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'user-barber-1',
    email: 'juan@barberiapro.com',
    name: 'Juan Perez',
    phone: '+52 55 2222 2222',
    role: 'BARBER',
    tenantId: 'tenant-1',
    createdAt: new Date('2024-02-01'),
  },
  {
    id: 'user-barber-2',
    email: 'miguel@barberiapro.com',
    name: 'Miguel Lopez',
    phone: '+52 55 3333 3333',
    role: 'BARBER',
    tenantId: 'tenant-1',
    createdAt: new Date('2024-02-15'),
  },
  {
    id: 'user-barber-3',
    email: 'roberto@barberiapro.com',
    name: 'Roberto Sanchez',
    phone: '+52 55 4444 4444',
    role: 'BARBER',
    tenantId: 'tenant-1',
    createdAt: new Date('2024-03-01'),
  },
];

// Mock Barber Profiles
export const mockBarbers: BarberProfile[] = [
  {
    id: 'barber-1',
    userId: 'user-barber-1',
    tenantId: 'tenant-1',
    bio: 'Especialista en cortes clasicos y modernos con 8 anos de experiencia.',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
    rating: 4.8,
    totalReviews: 124,
    isActive: true,
    workingHours: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '19:00', isAvailable: true },
      { dayOfWeek: 2, startTime: '09:00', endTime: '19:00', isAvailable: true },
      { dayOfWeek: 3, startTime: '09:00', endTime: '19:00', isAvailable: true },
      { dayOfWeek: 4, startTime: '09:00', endTime: '19:00', isAvailable: true },
      { dayOfWeek: 5, startTime: '09:00', endTime: '19:00', isAvailable: true },
      { dayOfWeek: 6, startTime: '10:00', endTime: '16:00', isAvailable: true },
    ],
  },
  {
    id: 'barber-2',
    userId: 'user-barber-2',
    tenantId: 'tenant-1',
    bio: 'Experto en degradados y disenos artisticos. Tu estilo, mi pasion.',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face',
    rating: 4.9,
    totalReviews: 89,
    isActive: true,
    workingHours: [
      { dayOfWeek: 1, startTime: '10:00', endTime: '20:00', isAvailable: true },
      { dayOfWeek: 2, startTime: '10:00', endTime: '20:00', isAvailable: true },
      { dayOfWeek: 3, startTime: '10:00', endTime: '20:00', isAvailable: true },
      { dayOfWeek: 4, startTime: '10:00', endTime: '20:00', isAvailable: true },
      { dayOfWeek: 5, startTime: '10:00', endTime: '20:00', isAvailable: true },
      { dayOfWeek: 6, startTime: '09:00', endTime: '15:00', isAvailable: true },
    ],
  },
  {
    id: 'barber-3',
    userId: 'user-barber-3',
    tenantId: 'tenant-1',
    bio: 'Maestro en barbas y afeitados tradicionales con navaja.',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
    rating: 4.7,
    totalReviews: 67,
    isActive: true,
    workingHours: [
      { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', isAvailable: true },
      { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', isAvailable: true },
      { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', isAvailable: true },
      { dayOfWeek: 5, startTime: '08:00', endTime: '18:00', isAvailable: true },
      { dayOfWeek: 6, startTime: '08:00', endTime: '14:00', isAvailable: true },
    ],
  },
];

// Mock Services
export const mockServices: Service[] = [
  {
    id: 'service-1',
    tenantId: 'tenant-1',
    name: 'Corte Clasico',
    description: 'Corte tradicional con tijera y maquina',
    price: 150,
    visibleCurrency: 'MXN',
    duration: 30,
    isActive: true,
  },
  {
    id: 'service-2',
    tenantId: 'tenant-1',
    name: 'Corte + Barba',
    description: 'Combo completo: corte de cabello y arreglo de barba',
    price: 250,
    visibleCurrency: 'MXN',
    duration: 60,
    isActive: true,
  },
  {
    id: 'service-3',
    tenantId: 'tenant-1',
    name: 'Degradado',
    description: 'Corte con degradado (fade) de precision',
    price: 180,
    visibleCurrency: 'MXN',
    duration: 45,
    isActive: true,
  },
  {
    id: 'service-4',
    tenantId: 'tenant-1',
    name: 'Arreglo de Barba',
    description: 'Perfilado y arreglo de barba con navaja',
    price: 120,
    visibleCurrency: 'MXN',
    duration: 30,
    isActive: true,
  },
  {
    id: 'service-5',
    tenantId: 'tenant-1',
    name: 'Afeitado Tradicional',
    description: 'Afeitado clasico con toalla caliente y navaja',
    price: 200,
    visibleCurrency: 'MXN',
    duration: 45,
    isActive: true,
  },
  {
    id: 'service-6',
    tenantId: 'tenant-1',
    name: 'Diseno Artistico',
    description: 'Disenos personalizados y lineas',
    price: 100,
    visibleCurrency: 'MXN',
    duration: 20,
    isActive: true,
  },
];

// Today's date helpers
const today = new Date();
const getDateString = (daysFromNow: number) => {
  const date = new Date(today);
  date.setDate(date.getDate() + daysFromNow);
  return date;
};

// Mock Appointments
export const mockAppointments: Appointment[] = [
  {
    id: 'apt-1',
    tenantId: 'tenant-1',
    clientId: 'client-1',
    barberId: 'barber-1',
    serviceIds: ['service-2'],
    date: getDateString(0),
    startTime: '10:00',
    endTime: '11:00',
    status: 'confirmed',
    paymentStatus: 'paid',
    paymentMethod: 'stripe',
    transactionId: 'txn_123',
    totalAmount: 250,
    createdAt: getDateString(-1),
  },
  {
    id: 'apt-2',
    tenantId: 'tenant-1',
    clientId: 'client-2',
    barberId: 'barber-1',
    serviceIds: ['service-1'],
    date: getDateString(0),
    startTime: '11:30',
    endTime: '12:00',
    status: 'pending',
    paymentStatus: 'unpaid',
    totalAmount: 150,
    createdAt: getDateString(0),
  },
  {
    id: 'apt-3',
    tenantId: 'tenant-1',
    clientId: 'client-3',
    barberId: 'barber-2',
    serviceIds: ['service-3', 'service-4'],
    date: getDateString(0),
    startTime: '14:00',
    endTime: '15:15',
    status: 'confirmed',
    paymentStatus: 'partial',
    paymentMethod: 'mercadopago',
    totalAmount: 300,
    createdAt: getDateString(-2),
  },
  {
    id: 'apt-4',
    tenantId: 'tenant-1',
    clientId: 'client-4',
    barberId: 'barber-1',
    serviceIds: ['service-5'],
    date: getDateString(1),
    startTime: '09:00',
    endTime: '09:45',
    status: 'confirmed',
    paymentStatus: 'paid',
    paymentMethod: 'stripe',
    totalAmount: 200,
    createdAt: getDateString(-1),
  },
  {
    id: 'apt-5',
    tenantId: 'tenant-1',
    clientId: 'client-5',
    barberId: 'barber-3',
    serviceIds: ['service-2'],
    date: getDateString(0),
    startTime: '16:00',
    endTime: '17:00',
    status: 'pending',
    paymentStatus: 'unpaid',
    totalAmount: 250,
    createdAt: getDateString(0),
  },
];

// Mock client names for display
export const mockClients: Record<string, { name: string; phone: string }> = {
  'client-1': { name: 'Pedro Garcia', phone: '+52 55 5555 1111' },
  'client-2': { name: 'Luis Hernandez', phone: '+52 55 5555 2222' },
  'client-3': { name: 'Fernando Torres', phone: '+52 55 5555 3333' },
  'client-4': { name: 'Ricardo Mendez', phone: '+52 55 5555 4444' },
  'client-5': { name: 'Andres Ramirez', phone: '+52 55 5555 5555' },
};

// Mock Reviews
export const mockReviews: Review[] = [
  {
    id: 'review-1',
    appointmentId: 'apt-old-1',
    barberId: 'barber-1',
    clientId: 'client-1',
    rating: 5,
    comment: 'Excelente servicio, muy profesional.',
    createdAt: getDateString(-7),
  },
  {
    id: 'review-2',
    appointmentId: 'apt-old-2',
    barberId: 'barber-2',
    clientId: 'client-2',
    rating: 5,
    comment: 'El mejor degradado que me han hecho.',
    createdAt: getDateString(-5),
  },
  {
    id: 'review-3',
    appointmentId: 'apt-old-3',
    barberId: 'barber-1',
    clientId: 'client-3',
    rating: 4,
    comment: 'Buen servicio, llegue tarde y me atendio sin problema.',
    createdAt: getDateString(-3),
  },
];

// Mock Transactions
export const mockTransactions: Transaction[] = [
  {
    id: 'txn-1',
    tenantId: 'tenant-1',
    type: 'income',
    category: 'Servicios',
    amount: 250,
    description: 'Corte + Barba - Pedro Garcia',
    appointmentId: 'apt-1',
    createdAt: getDateString(0),
  },
  {
    id: 'txn-2',
    tenantId: 'tenant-1',
    type: 'expense',
    category: 'Insumos',
    amount: 500,
    description: 'Productos de limpieza',
    createdAt: getDateString(-1),
  },
  {
    id: 'txn-3',
    tenantId: 'tenant-1',
    type: 'income',
    category: 'Servicios',
    amount: 200,
    description: 'Afeitado Tradicional - Ricardo Mendez',
    appointmentId: 'apt-4',
    createdAt: getDateString(-1),
  },
  {
    id: 'txn-4',
    tenantId: 'tenant-1',
    type: 'expense',
    category: 'Mantenimiento',
    amount: 300,
    description: 'Reparacion de silla',
    createdAt: getDateString(-2),
  },
];

// Mock Blacklist
export const mockBlacklist: Blacklist[] = [
  {
    id: 'bl-1',
    tenantId: 'tenant-1',
    phone: '+52 55 9999 9999',
    reason: 'No asistio 3 veces consecutivas',
    noShowCount: 3,
    createdAt: getDateString(-14),
  },
];

// Generate available time slots for a specific date
export function generateTimeSlots(
  date: Date,
  barberId: string,
  bookedSlots: string[] = []
): TimeSlot[] {
  const barber = mockBarbers.find((b) => b.id === barberId);
  if (!barber) return [];

  const dayOfWeek = date.getDay();
  const workingHour = barber.workingHours.find(
    (wh) => wh.dayOfWeek === dayOfWeek
  );

  if (!workingHour || !workingHour.isAvailable) return [];

  const slots: TimeSlot[] = [];
  const [startHour] = workingHour.startTime.split(':').map(Number);
  const [endHour] = workingHour.endTime.split(':').map(Number);

  for (let hour = startHour; hour < endHour; hour++) {
    for (const minute of ['00', '30']) {
      const time = `${hour.toString().padStart(2, '0')}:${minute}`;
      slots.push({
        time,
        available: !bookedSlots.includes(time),
      });
    }
  }

  return slots;
}

// Get barber's booked slots for a specific date
export function getBookedSlots(barberId: string, date: Date): string[] {
  return mockAppointments
    .filter(
      (apt) =>
        apt.barberId === barberId &&
        apt.date.toDateString() === date.toDateString() &&
        apt.status !== 'cancelled'
    )
    .map((apt) => apt.startTime);
}

// Helper to get user name
export function getUserName(userId: string): string {
  const user = mockUsers.find((u) => u.id === userId);
  return user?.name || 'Usuario Desconocido';
}

// Dashboard metrics
export function getDashboardMetrics() {
  const todayAppointments = mockAppointments.filter(
    (apt) => apt.date.toDateString() === today.toDateString()
  );

  const todayIncome = mockTransactions
    .filter(
      (t) =>
        t.type === 'income' && t.createdAt.toDateString() === today.toDateString()
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const todayExpenses = mockTransactions
    .filter(
      (t) =>
        t.type === 'expense' &&
        t.createdAt.toDateString() === today.toDateString()
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const pendingAppointments = todayAppointments.filter(
    (apt) => apt.status === 'pending'
  ).length;

  // Find top barber
  const barberAppointments = mockBarbers.map((barber) => ({
    barber,
    count: mockAppointments.filter(
      (apt) =>
        apt.barberId === barber.id &&
        apt.status === 'completed'
    ).length,
  }));

  const topBarber = barberAppointments.sort((a, b) => b.count - a.count)[0];

  return {
    todayAppointments: todayAppointments.length,
    todayIncome,
    todayExpenses,
    netProfit: todayIncome - todayExpenses,
    pendingAppointments,
    topBarber: topBarber?.barber,
  };
}
