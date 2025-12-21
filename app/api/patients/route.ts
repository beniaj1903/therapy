import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Force dynamic rendering - disable caching
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    console.log("[GET /api/patients] Fetching patients...");
    const patients = await db.patient.findMany({
      orderBy: {
        name: "asc",
      },
    });

    console.log(`[GET /api/patients] Successfully fetched ${patients.length} patients`);
    return NextResponse.json(patients);
  } catch (error) {
    console.error("Error fetching patients:", error);
    console.error("Error details:", {
      name: error instanceof Error ? error.name : "Unknown",
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        error: "Failed to fetch patients",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[POST /api/patients] Creating patient...");
    const body = await request.json();
    const { name, email, phone, dateOfBirth, notes } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const patient = await db.patient.create({
      data: {
        name,
        email,
        phone,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        notes,
      },
    });

    console.log(`[POST /api/patients] Successfully created patient: ${patient.id}`);
    return NextResponse.json(patient, { status: 201 });
  } catch (error) {
    console.error("Error creating patient:", error);
    console.error("Error details:", {
      name: error instanceof Error ? error.name : "Unknown",
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      {
        error: "Failed to create patient",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
