'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardHeader } from '@/components/dashboard/header'
import { AppointmentCalendar } from '@/components/dashboard/appointment-calendar'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addDays, subDays, startOfWeek, endOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { getTenantAppointments } from '@/app/actions/dashboard'
import type { AppointmentWithDetails } from '@/app/actions/dashboard'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type ViewMode = 'day' | 'week'

export default function AppointmentsPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('day')
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [currency, setCurrency] = useState('MXN')
  
  // Get user's tenant on mount
  useEffect(() => {
    const fetchUserTenant = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('tenant:tenants(*)')
          .eq('id', user.id)
          .single()
        
        if (userData?.tenant) {
          setTenantId((userData.tenant as { id: string }).id)
          setCurrency((userData.tenant as { currency: string }).currency || 'MXN')
        }
      }
    }
    
    fetchUserTenant()
  }, [])
  
  const fetchAppointments = useCallback(async () => {
    if (!tenantId) return
    
    setLoading(true)
    
    let startDate: string
    let endDate: string
    
    if (viewMode === 'day') {
      startDate = format(selectedDate, 'yyyy-MM-dd')
      endDate = startDate
    } else {
      startDate = format(startOfWeek(selectedDate, { weekStartsOn: 1 }), 'yyyy-MM-dd')
      endDate = format(endOfWeek(selectedDate, { weekStartsOn: 1 }), 'yyyy-MM-dd')
    }
    
    try {
      const data = await getTenantAppointments(tenantId, startDate, endDate)
      setAppointments(data)
    } catch (error) {
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }, [tenantId, selectedDate, viewMode])
  
  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])
  
  const navigateDate = (direction: 'prev' | 'next') => {
    const days = viewMode === 'day' ? 1 : 7
    setSelectedDate(prev => 
      direction === 'prev' ? subDays(prev, days) : addDays(prev, days)
    )
  }
  
  const goToToday = () => {
    setSelectedDate(new Date())
  }
  
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader 
        title="Calendario de Citas" 
        subtitle={format(selectedDate, "EEEE d 'de' MMMM, yyyy", { locale: es })}
      />
      
      <div className="p-6 space-y-4">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => navigateDate('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="min-w-[200px]">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedDate, 'd MMM yyyy', { locale: es })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  locale={es}
                />
              </PopoverContent>
            </Popover>
            
            <Button variant="outline" size="icon" onClick={() => navigateDate('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button variant="ghost" onClick={goToToday}>
              Hoy
            </Button>
          </div>
          
          <div className="flex items-center rounded-lg border p-1">
            <Button
              variant={viewMode === 'day' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('day')}
            >
              Día
            </Button>
            <Button
              variant={viewMode === 'week' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('week')}
            >
              Semana
            </Button>
          </div>
        </div>
        
        {/* Calendar View */}
        <Card className="flex-1 overflow-hidden">
          <AppointmentCalendar
            appointments={appointments}
            selectedDate={selectedDate}
            viewMode={viewMode}
            loading={loading}
            currency={currency}
            onRefresh={fetchAppointments}
          />
        </Card>
      </div>
    </div>
  )
}
