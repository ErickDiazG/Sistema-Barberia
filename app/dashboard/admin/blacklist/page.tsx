'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Plus, Trash2, Phone, AlertTriangle } from 'lucide-react'
import { getBlacklist, addToBlacklist, removeFromBlacklist } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import type { Blacklist } from '@/lib/types'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function BlacklistPage() {
  const [blacklist, setBlacklist] = useState<Blacklist[]>([])
  const [loading, setLoading] = useState(true)
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  
  // Form state
  const [phone, setPhone] = useState('')
  const [reason, setReason] = useState('')
  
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
  
  const fetchBlacklist = useCallback(async () => {
    if (!tenantId) return
    setLoading(true)
    const data = await getBlacklist(tenantId)
    setBlacklist(data)
    setLoading(false)
  }, [tenantId])
  
  useEffect(() => {
    fetchBlacklist()
  }, [fetchBlacklist])
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenantId) return
    
    setFormLoading(true)
    
    await addToBlacklist({
      tenantId,
      phone: phone.replace(/\D/g, ''),
      reason
    })
    
    setFormLoading(false)
    setDialogOpen(false)
    setPhone('')
    setReason('')
    fetchBlacklist()
  }
  
  const handleRemove = async (id: string) => {
    await removeFromBlacklist(id)
    fetchBlacklist()
  }
  
  return (
    <div className="flex flex-col">
      <DashboardHeader title="Lista Negra" subtitle="Clientes bloqueados para hacer reservas" />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <span className="text-lg font-semibold">
                {blacklist.length} número{blacklist.length !== 1 ? 's' : ''} bloqueado{blacklist.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar número
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Agregar a Lista Negra</DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Número de teléfono</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10 dígitos"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="reason">Razón (opcional)</Label>
                    <Textarea
                      id="reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Ej: No-show repetido, comportamiento inapropiado..."
                      rows={2}
                    />
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={formLoading}>
                      {formLoading ? <Spinner className="mr-2 h-4 w-4" /> : null}
                      Agregar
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
          ) : blacklist.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No hay números en la lista negra</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {blacklist.map((item) => (
                <Card key={item.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                        <Phone className="h-5 w-5 text-destructive" />
                      </div>
                      <div>
                        <p className="font-semibold">{item.phone}</p>
                        {item.reason && (
                          <p className="text-sm text-muted-foreground">{item.reason}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          No-shows: {item.no_show_count} | Agregado: {format(new Date(item.created_at), "d 'de' MMMM, yyyy", { locale: es })}
                        </p>
                      </div>
                    </div>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="icon">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar de la lista negra?</AlertDialogTitle>
                          <AlertDialogDescription>
                            El número {item.phone} podrá volver a hacer reservas.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRemove(item.id)}>
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
