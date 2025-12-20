import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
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

    return NextResponse.json({
      totalPatients,
      todayAppointments,
      upcomingAppointments,
      totalResources,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard statistics" },
      { status: 500 }
    );
  }
}
