import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Scissors, Calendar, Users, CreditCard, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-foreground px-4 py-24 text-background">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-background/20 bg-background/10 px-4 py-2">
            <Scissors className="h-4 w-4" />
            <span className="text-sm font-medium">Sistema de reservas para barberías</span>
          </div>
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
            Agenda citas de forma simple y profesional
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-background/80">
            BarberFlow es el sistema completo para gestionar tu barbería. Reservas en línea, 
            gestión de barberos, comisiones automáticas y control de caja en una sola plataforma.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/barberia-el-rey">
                Ver demo de reservas
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-background/20 text-background hover:bg-background/10" asChild>
              <Link href="/auth/login">
                Iniciar sesión
              </Link>
            </Button>
          </div>
        </div>
      </section>
      
      {/* Features */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Todo lo que necesitas</h2>
            <p className="mt-4 text-muted-foreground">
              Herramientas diseñadas para barberías modernas
            </p>
          </div>
          
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-6">
              <Calendar className="h-10 w-10 text-foreground" />
              <h3 className="mt-4 font-semibold">Reservas en línea</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Tus clientes reservan 24/7 desde cualquier dispositivo
              </p>
            </Card>
            
            <Card className="p-6">
              <Users className="h-10 w-10 text-foreground" />
              <h3 className="mt-4 font-semibold">Gestión de equipo</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Administra barberos, horarios y servicios fácilmente
              </p>
            </Card>
            
            <Card className="p-6">
              <CreditCard className="h-10 w-10 text-foreground" />
              <h3 className="mt-4 font-semibold">Pagos integrados</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Acepta pagos con tarjeta y Mercado Pago
              </p>
            </Card>
            
            <Card className="p-6">
              <Scissors className="h-10 w-10 text-foreground" />
              <h3 className="mt-4 font-semibold">Comisiones automáticas</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Calcula comisiones por barbero automáticamente
              </p>
            </Card>
          </div>
        </div>
      </section>
      
      {/* CTA */}
      <section className="border-t bg-muted/50 px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold">¿Listo para probarlo?</h2>
          <p className="mt-4 text-muted-foreground">
            Explora el demo de reservas para ver cómo tus clientes agendarán sus citas
          </p>
          <Button size="lg" className="mt-8" asChild>
            <Link href="/barberia-el-rey">
              Probar Barbería El Rey
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t px-4 py-8">
        <div className="mx-auto max-w-6xl text-center text-sm text-muted-foreground">
          <p>BarberFlow - Sistema de gestión para barberías</p>
        </div>
      </footer>
    </main>
  )
}
