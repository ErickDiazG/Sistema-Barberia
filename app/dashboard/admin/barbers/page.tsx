'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Plus, User, Star, Mail, Phone } from 'lucide-react'
import { getBarbersByTenantWithUsers, createBarber, updateBarber } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import type { BarberProfile, User as UserType } from '@/lib/types'

export default function BarbersPage() {
  const [barbers, setBarbers] = useState<(BarberProfile & { user: UserType })[]>([])
  const [loading, setLoading] = useState(true)
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [bio, setBio] = useState('')
  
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
        }
      }
    }
    
    fetchUserTenant()
  }, [])
  
  const fetchBarbers = useCallback(async () => {
    if (!tenantId) return
    setLoading(true)
    const data = await getBarbersByTenantWithUsers(tenantId)
    setBarbers(data)
    setLoading(false)
  }, [tenantId])
  
  useEffect(() => {
    fetchBarbers()
  }, [fetchBarbers])
  
  const resetForm = () => {
    setEmail('')
    setPassword('')
    setFullName('')
    setPhone('')
    setBio('')
    setError(null)
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenantId) return
    
    setFormLoading(true)
    setError(null)
    
    const result = await createBarber({
      tenantId,
      email,
      password,
      fullName,
      phone: phone || undefined,
      bio: bio || undefined
    })
    
    setFormLoading(false)
    
    if (!result.success) {
      setError(result.error || 'Error al crear barbero')
      return
    }
    
    setDialogOpen(false)
    resetForm()
    fetchBarbers()
  }
  
  const handleToggleActive = async (barber: BarberProfile) => {
    await updateBarber(barber.id, { is_active: !barber.is_active })
    fetchBarbers()
  }
  
  return (
    <div className="flex flex-col">
      <DashboardHeader title="Barberos" subtitle="Gestiona el equipo de tu barbería" />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {barbers.length} barbero{barbers.length !== 1 ? 's' : ''}
            </h2>
            
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open)
              if (!open) resetForm()
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Barbero
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Agregar Barbero</DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nombre completo *</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nombre del barbero"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Correo electrónico *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="barbero@ejemplo.com"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Contraseña *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10 dígitos"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Biografía</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Especialidades, experiencia..."
                      rows={2}
                    />
                  </div>
                  
                  {error && (
                    <p className="text-sm text-destructive">{error}</p>
                  )}
                  
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={formLoading}>
                      {formLoading ? <Spinner className="mr-2 h-4 w-4" /> : null}
                      Crear barbero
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
          ) : barbers.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <User className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">No hay barberos registrados</p>
                <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar primer barbero
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {barbers.map((barber) => (
                <Card key={barber.id} className={!barber.is_active ? 'opacity-60' : ''}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      {barber.photo_url ? (
                        <img
                          src={barber.photo_url}
                          alt={barber.user?.full_name || ''}
                          className="h-14 w-14 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                          <User className="h-7 w-7 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{barber.user?.full_name || 'Sin nombre'}</h3>
                          {!barber.is_active && (
                            <Badge variant="secondary">Inactivo</Badge>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {barber.user?.email}
                          </span>
                          {barber.user?.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {barber.user.phone}
                            </span>
                          )}
                        </div>
                        {barber.total_reviews > 0 && (
                          <div className="mt-1 flex items-center gap-1 text-sm">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span>{Number(barber.average_rating).toFixed(1)}</span>
                            <span className="text-muted-foreground">
                              ({barber.total_reviews} reseñas)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`active-${barber.id}`} className="text-sm">
                        Activo
                      </Label>
                      <Switch
                        id={`active-${barber.id}`}
                        checked={barber.is_active}
                        onCheckedChange={() => handleToggleActive(barber)}
                      />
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
