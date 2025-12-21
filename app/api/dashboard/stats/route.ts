import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Force dynamic rendering - disable caching
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    console.log("[GET /api/dashboard/stats] Fetching dashboard statistics...");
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

    const stats = {
      totalPatients,
      todayAppointments,
      upcomingAppointments,
      totalResources,
    };

    console.log("[GET /api/dashboard/stats] Successfully fetched stats:", stats);

    return NextResponse.json(stats, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    console.error("Error details:", {
      name: error instanceof Error ? error.name : "Unknown",
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        error: "Failed to fetch dashboard statistics",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
