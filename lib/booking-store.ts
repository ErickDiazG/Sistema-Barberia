'use client'

import { create } from 'zustand'
import type { Tenant, BarberProfile, Service, User } from '@/lib/types'

export interface BookingState {
  step: 1 | 2 | 3 | 4
  tenant: Tenant | null
  barbers: (BarberProfile & { user: User })[]
  services: Service[]
  selectedBarber: (BarberProfile & { user: User }) | null
  selectedServices: Service[]
  selectedDate: Date | null
  selectedTime: string | null
  clientName: string
  clientPhone: string
  notes: string
  
  // Actions
  setTenant: (tenant: Tenant) => void
  setBarbers: (barbers: (BarberProfile & { user: User })[]) => void
  setServices: (services: Service[]) => void
  setStep: (step: 1 | 2 | 3 | 4) => void
  selectBarber: (barber: (BarberProfile & { user: User }) | null) => void
  toggleService: (service: Service) => void
  setSelectedDate: (date: Date | null) => void
  setSelectedTime: (time: string | null) => void
  setClientName: (name: string) => void
  setClientPhone: (phone: string) => void
  setNotes: (notes: string) => void
  reset: () => void
  getTotalDuration: () => number
  getTotalPrice: () => number
}

const initialState = {
  step: 1 as const,
  tenant: null,
  barbers: [],
  services: [],
  selectedBarber: null,
  selectedServices: [],
  selectedDate: null,
  selectedTime: null,
  clientName: '',
  clientPhone: '',
  notes: '',
}

export const useBookingStore = create<BookingState>((set, get) => ({
  ...initialState,
  
  setTenant: (tenant) => set({ tenant }),
  setBarbers: (barbers) => set({ barbers }),
  setServices: (services) => set({ services }),
  setStep: (step) => set({ step }),
  
  selectBarber: (barber) => set({ 
    selectedBarber: barber,
    selectedDate: null,
    selectedTime: null 
  }),
  
  toggleService: (service) => set((state) => {
    const exists = state.selectedServices.find(s => s.id === service.id)
    if (exists) {
      return { selectedServices: state.selectedServices.filter(s => s.id !== service.id) }
    }
    return { selectedServices: [...state.selectedServices, service] }
  }),
  
  setSelectedDate: (date) => set({ selectedDate: date, selectedTime: null }),
  setSelectedTime: (time) => set({ selectedTime: time }),
  setClientName: (name) => set({ clientName: name }),
  setClientPhone: (phone) => set({ clientPhone: phone }),
  setNotes: (notes) => set({ notes }),
  
  reset: () => set(initialState),
  
  getTotalDuration: () => {
    const { selectedServices } = get()
    return selectedServices.reduce((acc, s) => acc + s.duration_minutes, 0)
  },
  
  getTotalPrice: () => {
    const { selectedServices } = get()
    return selectedServices.reduce((acc, s) => acc + Number(s.price), 0)
  },
}))
