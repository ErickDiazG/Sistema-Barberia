'use client'

import { useState, useEffect } from 'react'
import { DashboardHeader } from '@/components/dashboard/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Scissors, ExternalLink } from 'lucide-react'
import { updateTenantBranding } from '@/app/actions/admin'
import { createClient } from '@/lib/supabase/client'
import type { Tenant } from '@/lib/types'

export default function BrandingPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  // Form state
  const [name, setName] = useState('')
  const [primaryColor, setPrimaryColor] = useState('#000000')
  const [secondaryColor, setSecondaryColor] = useState('#FFFFFF')
  
  useEffect(() => {
    const fetchTenant = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('tenant:tenants(*)')
          .eq('id', user.id)
          .single()
        
        if (userData?.tenant) {
          const t = userData.tenant as Tenant
          setTenant(t)
          setName(t.name)
          setPrimaryColor(t.primary_color)
          setSecondaryColor(t.secondary_color)
        }
      }
      setLoading(false)
    }
    
    fetchTenant()
  }, [])
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenant) return
    
    setSaving(true)
    
    await updateTenantBranding(tenant.id, {
      name,
      primary_color: primaryColor,
      secondary_color: secondaryColor
    })
    
    setSaving(false)
  }
  
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }
  
  return (
    <div className="flex flex-col">
      <DashboardHeader title="Branding" subtitle="Personaliza la apariencia de tu booth de reservas" />
      
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Form */}
            <Card>
              <CardHeader>
                <CardTitle>Configuración</CardTitle>
                <CardDescription>
                  Estos colores se aplicarán a tu página de reservas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre de la barbería</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="primary">Color primario</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          id="primary"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="h-10 w-14 cursor-pointer rounded border"
                        />
                        <Input
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="secondary">Color secundario</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          id="secondary"
                          value={secondaryColor}
                          onChange={(e) => setSecondaryColor(e.target.value)}
                          className="h-10 w-14 cursor-pointer rounded border"
                        />
                        <Input
                          value={secondaryColor}
                          onChange={(e) => setSecondaryColor(e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Button type="submit" disabled={saving}>
                    {saving ? <Spinner className="mr-2 h-4 w-4" /> : null}
                    Guardar cambios
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            {/* Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Vista previa</CardTitle>
                <CardDescription>
                  Así se verá el encabezado de tu página de reservas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div 
                  className="rounded-lg p-6"
                  style={{ backgroundColor: primaryColor }}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="flex h-12 w-12 items-center justify-center rounded-lg"
                      style={{ backgroundColor: secondaryColor }}
                    >
                      <Scissors className="h-6 w-6" style={{ color: primaryColor }} />
                    </div>
                    <div>
                      <h3 
                        className="text-xl font-bold"
                        style={{ color: secondaryColor }}
                      >
                        {name}
                      </h3>
                      <p 
                        className="text-sm opacity-80"
                        style={{ color: secondaryColor }}
                      >
                        Reserva tu cita
                      </p>
                    </div>
                  </div>
                </div>
                
                {tenant && (
                  <div className="mt-4 text-center">
                    <a
                      href={`/${tenant.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline"
                    >
                      Ver página de reservas
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
