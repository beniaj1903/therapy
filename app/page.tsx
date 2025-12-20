import Link from "next/link";
import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { StatsCard } from "@/components/dashboard/stats-card";
import { db } from "@/lib/db";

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
    <div className="space-y-8">
      <WelcomeBanner />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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

      <div className="grid gap-6 md:grid-cols-3">
        <Link
          href="/agendamiento"
          className="group rounded-lg border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary"
        >
          <h2 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
            📅 Agendamiento
          </h2>
          <p className="text-muted-foreground">
            Gestiona citas, sesiones, clases y eventos con tus pacientes.
          </p>
        </Link>

        <Link
          href="/aprendizaje"
          className="group rounded-lg border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary"
        >
          <h2 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
            📚 Aprendizaje
          </h2>
          <p className="text-muted-foreground">
            Accede a recursos, toma notas y mejora tu práctica profesional.
          </p>
        </Link>

        <Link
          href="/pacientes"
          className="group rounded-lg border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary"
        >
          <h2 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
            👥 Pacientes
          </h2>
          <p className="text-muted-foreground">
            Administra la información y el historial de tus pacientes.
          </p>
        </Link>
      </div>
    </div>
  );
}
