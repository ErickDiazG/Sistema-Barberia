'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, Users, DollarSign, TrendingUp, Download } from 'lucide-react'
import { getBarberCommissions } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns'
import { es } from 'date-fns/locale'

interface BarberCommission {
  barberId: string
  barberName: string
  totalServices: number
  totalRevenue: number
  totalCommission: number
}

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState<BarberCommission[]>([])
  const [loading, setLoading] = useState(true)
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [currency, setCurrency] = useState('MXN')
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  
  useEffect(() => {
    const fetchUserTenant = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('tenant:tenants(*)')
          .eq('firebase_uid', user.id)
          .single()
        
        if (userData?.tenant) {
          const tenantObj = Array.isArray(userData.tenant) ? userData.tenant[0] : userData.tenant;
          setTenantId((tenantObj as { id: string }).id)
          setCurrency((tenantObj as { currency: string }).currency || 'MXN')
        }
      }
    }
    
    fetchUserTenant()
  }, [])
  
  const fetchCommissions = useCallback(async () => {
    if (!tenantId) return
    setLoading(true)
    
    const startDate = format(startOfMonth(selectedMonth), 'yyyy-MM-dd')
    const endDate = format(endOfMonth(selectedMonth), 'yyyy-MM-dd')
    
    const data = await getBarberCommissions(tenantId, startDate, endDate)
    setCommissions(data)
    setLoading(false)
  }, [tenantId, selectedMonth])
  
  useEffect(() => {
    fetchCommissions()
  }, [fetchCommissions])
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency,
    }).format(price)
  }
  
  const totalRevenue = commissions.reduce((acc, c) => acc + c.totalRevenue, 0)
  const totalCommissions = commissions.reduce((acc, c) => acc + c.totalCommission, 0)
  const totalServices = commissions.reduce((acc, c) => acc + c.totalServices, 0)
  
  const handleExportPDF = () => {
    window.print();
  };
  
  return (
    <div className="flex flex-col">
      <DashboardHeader title="Comisiones" subtitle="Resumen de comisiones por barbero" />
      
      {/* Hide the navigation during print, make main content full width */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          #printable-area, #printable-area * { visibility: visible; }
          #printable-area { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}} />

      <main className="flex-1 p-6" id="printable-area">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* Month Navigation */}
          <div className="flex items-center justify-between no-print">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSelectedMonth(prev => subMonths(prev, 1))}
            >
              {'<'}
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="min-w-[200px]">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedMonth, 'MMMM yyyy', { locale: es })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedMonth}
                  onSelect={(date) => date && setSelectedMonth(date)}
                  locale={es}
                />
              </PopoverContent>
            </Popover>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSelectedMonth(prev => addMonths(prev, 1))}
            >
              {'>'}
            </Button>
            
            <Button onClick={handleExportPDF} className="bg-orange-600 hover:bg-orange-700 text-white shadow-lg">
              <Download className="mr-2 h-4 w-4" />
              Exportar a PDF
            </Button>
          </div>
          
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Servicios Completados</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalServices}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Comisiones a Pagar</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {formatPrice(totalCommissions)}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Commissions by Barber */}
          <Card>
            <CardHeader>
              <CardTitle>Desglose por Barbero</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex h-48 items-center justify-center">
                  <Spinner className="h-8 w-8" />
                </div>
              ) : commissions.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  No hay servicios completados este mes
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm text-muted-foreground">
                        <th className="pb-3 font-medium">Barbero</th>
                        <th className="pb-3 font-medium text-center">Servicios</th>
                        <th className="pb-3 font-medium text-right">Ingresos</th>
                        <th className="pb-3 font-medium text-right">Comisión</th>
                        <th className="pb-3 font-medium text-right">Neto Local</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commissions.map((commission) => (
                        <tr key={commission.barberId} className="border-b last:border-0">
                          <td className="py-4 font-medium">{commission.barberName}</td>
                          <td className="py-4 text-center">{commission.totalServices}</td>
                          <td className="py-4 text-right">{formatPrice(commission.totalRevenue)}</td>
                          <td className="py-4 text-right text-orange-600 font-medium">
                            {formatPrice(commission.totalCommission)}
                          </td>
                          <td className="py-4 text-right text-green-600 font-medium">
                            {formatPrice(commission.totalRevenue - commission.totalCommission)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 font-bold">
                        <td className="pt-4">Total</td>
                        <td className="pt-4 text-center">{totalServices}</td>
                        <td className="pt-4 text-right">{formatPrice(totalRevenue)}</td>
                        <td className="pt-4 text-right text-orange-600">{formatPrice(totalCommissions)}</td>
                        <td className="pt-4 text-right text-green-600">{formatPrice(totalRevenue - totalCommissions)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
