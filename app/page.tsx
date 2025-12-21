import Link from "next/link";
import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { StatsCard } from "@/components/dashboard/stats-card";
import { db } from "@/lib/db";

// Force dynamic rendering - disable all caching
export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getDashboardStats() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalPatients,
      todayAppointments,
      upcomingAppointments,
      totalResources,
    ] = await Promise.all([
      db.patient.count(),
      db.appointment.count({
        where: {
          startTime: {
            gte: today,
            lt: tomorrow,
          },
        },
      }),
      db.appointment.count({
        where: {
          startTime: {
            gte: today,
          },
          status: {
            in: ["SCHEDULED", "CONFIRMED"],
          },
        },
      }),
      db.learningResource.count(),
    ]);

    return {
      totalPatients,
      todayAppointments,
      upcomingAppointments,
      totalResources,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalPatients: 0,
      todayAppointments: 0,
      upcomingAppointments: 0,
      totalResources: 0,
    };
  }
}

export default async function Home() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6 sm:space-y-8">
      <WelcomeBanner />

      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Pacientes Totales"
          value={stats.totalPatients}
          description="Pacientes registrados en el sistema"
        />
        <StatsCard
          title="Citas Hoy"
          value={stats.todayAppointments}
          description="Sesiones programadas para hoy"
        />
        <StatsCard
          title="Próximas Citas"
          value={stats.upcomingAppointments}
          description="Citas confirmadas pendientes"
        />
        <StatsCard
          title="Recursos de Aprendizaje"
          value={stats.totalResources}
          description="Materiales y documentos disponibles"
        />
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-3">
        <Link
          href="/agendamiento"
          className="group rounded-lg border border-border bg-card-custom p-4 sm:p-6 shadow-sm transition-all hover:shadow-md hover:border-primary"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold group-hover:text-primary transition-colors">
              Agendamiento
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground">
            Gestiona citas, sesiones, clases y eventos con tus pacientes.
          </p>
        </Link>

        <Link
          href="/aprendizaje"
          className="group rounded-lg border border-border bg-card-custom p-4 sm:p-6 shadow-sm transition-all hover:shadow-md hover:border-primary"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-secondary/10 text-secondary group-hover:bg-secondary/20 transition-colors">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold group-hover:text-primary transition-colors">
              Aprendizaje
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground">
            Accede a recursos, toma notas y mejora tu práctica profesional.
          </p>
        </Link>

        <Link
          href="/pacientes"
          className="group rounded-lg border border-border bg-card-custom p-4 sm:p-6 shadow-sm transition-all hover:shadow-md hover:border-primary"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-accent/10 text-accent-foreground group-hover:bg-accent/20 transition-colors">
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold group-hover:text-primary transition-colors">
              Pacientes
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground">
            Administra la información y el historial de tus pacientes.
          </p>
        </Link>
      </div>
    </div>
  );
}
