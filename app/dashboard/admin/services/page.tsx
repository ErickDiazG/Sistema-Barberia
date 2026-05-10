'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Pencil, Clock, DollarSign } from 'lucide-react'
import { getServices, createService, updateService } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import type { Service } from '@/lib/types'

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [currency, setCurrency] = useState('MXN')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('')
  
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
  
  const fetchServices = useCallback(async () => {
    if (!tenantId) return
    setLoading(true)
    const data = await getServices(tenantId)
    setServices(data)
    setLoading(false)
  }, [tenantId])
  
  useEffect(() => {
    fetchServices()
  }, [fetchServices])
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency,
    }).format(price)
  }
  
  const resetForm = () => {
    setName('')
    setDescription('')
    setPrice('')
    setDuration('')
    setEditingService(null)
  }
  
  const handleEdit = (service: Service) => {
    setEditingService(service)
    setName(service.name)
    setDescription(service.description || '')
    setPrice(String(service.price))
    setDuration(String(service.duration_minutes))
    setDialogOpen(true)
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenantId) return
    
    setFormLoading(true)
    
    if (editingService) {
      await updateService(editingService.id, {
        name,
        description,
        price: parseFloat(price),
        duration_minutes: parseInt(duration)
      })
    } else {
      await createService({
        tenantId,
        name,
        description,
        price: parseFloat(price),
        durationMinutes: parseInt(duration)
      })
    }
    
    setFormLoading(false)
    setDialogOpen(false)
    resetForm()
    fetchServices()
  }
  
  const handleToggleActive = async (service: Service) => {
    await updateService(service.id, { is_active: !service.is_active })
    fetchServices()
  }
  
  return (
    <div className="flex flex-col">
      <DashboardHeader title="Servicios" subtitle="Gestiona los servicios de tu barbería" />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {services.length} servicio{services.length !== 1 ? 's' : ''}
            </h2>
            
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open)
              if (!open) resetForm()
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Servicio
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingService ? 'Editar Servicio' : 'Nuevo Servicio'}
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre del servicio</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej: Corte Clásico"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Descripción del servicio..."
                      rows={2}
                    />
                  </div>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="price">Precio ({currency})</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="150.00"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duración (minutos)</Label>
                      <Input
                        id="duration"
                        type="number"
                        min="5"
                        step="5"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="30"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={formLoading}>
                      {formLoading ? <Spinner className="mr-2 h-4 w-4" /> : null}
                      {editingService ? 'Guardar cambios' : 'Crear servicio'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <Spinner className="h-8 w-8" />
            </div>
          ) : services.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No hay servicios registrados</p>
                <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primer servicio
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {services.map((service) => (
                <Card key={service.id} className={!service.is_active ? 'opacity-60' : ''}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{service.name}</h3>
                        {!service.is_active && (
                          <Badge variant="secondary">Inactivo</Badge>
                        )}
                      </div>
                      {service.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {service.description}
                        </p>
                      )}
                      <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {formatPrice(Number(service.price))}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {service.duration_minutes} min
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`active-${service.id}`} className="text-sm">
                          Activo
                        </Label>
                        <Switch
                          id={`active-${service.id}`}
                          checked={service.is_active}
                          onCheckedChange={() => handleToggleActive(service)}
                        />
                      </div>
                      <Button variant="outline" size="icon" onClick={() => handleEdit(service)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
