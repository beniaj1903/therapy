import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma";
import "dotenv/config";

async function testConnection() {
  console.log("=== Testing Turso Database Connection ===\n");

  const databaseUrl = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_AUTH_TOKEN;

  console.log("Environment variables:");
  console.log("- DATABASE_URL:", databaseUrl ? `${databaseUrl.substring(0, 30)}...` : "NOT SET");
  console.log("- DATABASE_AUTH_TOKEN:", authToken ? `${authToken.substring(0, 20)}... (${authToken.length} chars)` : "NOT SET");
  console.log();

  if (!databaseUrl) {
    console.error("❌ DATABASE_URL is not set!");
    process.exit(1);
  }

  if (!authToken && databaseUrl.startsWith("libsql://")) {
    console.error("❌ DATABASE_AUTH_TOKEN is required for remote Turso connections!");
    process.exit(1);
  }

  try {
    console.log("Creating LibSQL adapter...");
    const adapter = new PrismaLibSql({
      url: databaseUrl,
      authToken: authToken,
    });
    console.log("✅ LibSQL adapter created successfully\n");

    console.log("Creating Prisma Client...");
    const prisma = new PrismaClient({
      adapter,
      log: ["query", "error", "warn"],
    });
    console.log("✅ Prisma Client created successfully\n");

    console.log("Testing database connection...");
    await prisma.$connect();
    console.log("✅ Connected to database successfully\n");

    console.log("Testing query: Counting patients...");
    const count = await prisma.patient.count();
    console.log(`✅ Query successful! Found ${count} patients\n`);

    console.log("Testing query: Fetching all patients...");
    const patients = await prisma.patient.findMany({
      take: 5,
    });
    console.log(`✅ Query successful! Retrieved ${patients.length} patients`);
    if (patients.length > 0) {
      console.log("First patient:", JSON.stringify(patients[0], null, 2));
    }
    console.log();

    await prisma.$disconnect();
    console.log("✅ Disconnected from database\n");

    console.log("=== All tests passed! ===");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error during database connection test:");
    console.error("Error name:", error instanceof Error ? error.name : "Unknown");
    console.error("Error message:", error instanceof Error ? error.message : String(error));
    if (error instanceof Error && error.stack) {
      console.error("Stack trace:", error.stack);
    }
    console.error("\nFull error object:", error);
    process.exit(1);
  }
}

testConnection();
