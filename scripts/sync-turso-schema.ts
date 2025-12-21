import { createClient } from "@libsql/client";
import "dotenv/config";
import * as fs from "fs";
import * as path from "path";

async function syncSchema() {
  console.log("=== Syncing Prisma Schema to Turso ===\n");

  const databaseUrl = process.env.DATABASE_URL;
  const authToken = process.env.DATABASE_AUTH_TOKEN;

  if (!databaseUrl || !authToken) {
    console.error("❌ DATABASE_URL and DATABASE_AUTH_TOKEN must be set");
    process.exit(1);
  }

  console.log("Database URL:", databaseUrl.substring(0, 30) + "...");
  console.log();

  try {
    // Create libSQL client
    const client = createClient({
      url: databaseUrl,
      authToken: authToken,
    });

    console.log("✅ Connected to Turso database\n");

    // Read and execute the schema SQL
    // First, we need to generate the SQL from Prisma schema
    console.log("Creating tables...\n");

    // Create all tables based on Prisma schema
    const sqlStatements = [
      // User table
      `CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "email" TEXT NOT NULL UNIQUE,
        "name" TEXT,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL
      );`,

      // Patient table
      `CREATE TABLE IF NOT EXISTS "Patient" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "name" TEXT NOT NULL,
        "email" TEXT,
        "phone" TEXT,
        "dateOfBirth" DATETIME,
        "notes" TEXT,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL
      );`,

      // Appointment table
      `CREATE TABLE IF NOT EXISTS "Appointment" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "title" TEXT NOT NULL,
        "description" TEXT,
        "startTime" DATETIME NOT NULL,
        "endTime" DATETIME NOT NULL,
        "type" TEXT NOT NULL DEFAULT 'SESSION',
        "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
        "patientId" TEXT,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL,
        FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE SET NULL ON UPDATE CASCADE
      );`,

      // LearningResource table
      `CREATE TABLE IF NOT EXISTS "LearningResource" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "title" TEXT NOT NULL,
        "description" TEXT,
        "content" TEXT,
        "fileUrl" TEXT,
        "fileType" TEXT,
        "category" TEXT,
        "tags" TEXT,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL
      );`,

      // Note table
      `CREATE TABLE IF NOT EXISTS "Note" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "content" TEXT NOT NULL,
        "learningResourceId" TEXT,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL,
        FOREIGN KEY ("learningResourceId") REFERENCES "LearningResource"("id") ON DELETE SET NULL ON UPDATE CASCADE
      );`,

      // WelcomeMessage table
      `CREATE TABLE IF NOT EXISTS "WelcomeMessage" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "message" TEXT NOT NULL,
        "date" DATETIME NOT NULL UNIQUE,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );`,

      // ChatThread table
      `CREATE TABLE IF NOT EXISTS "ChatThread" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "threadId" TEXT NOT NULL UNIQUE,
        "title" TEXT,
        "learningResourceId" TEXT,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL,
        FOREIGN KEY ("learningResourceId") REFERENCES "LearningResource"("id") ON DELETE SET NULL ON UPDATE CASCADE
      );`,

      // ChatMessage table
      `CREATE TABLE IF NOT EXISTS "ChatMessage" (
        "id" TEXT PRIMARY KEY NOT NULL,
        "role" TEXT NOT NULL,
        "content" TEXT NOT NULL,
        "chatThreadId" TEXT NOT NULL,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("chatThreadId") REFERENCES "ChatThread"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );`,
    ];

    for (const sql of sqlStatements) {
      const tableName = sql.match(/CREATE TABLE IF NOT EXISTS "(\w+)"/)?.[1];
      console.log(`Creating table: ${tableName}...`);
      await client.execute(sql);
      console.log(`✅ ${tableName} created`);
    }

    console.log("\n✅ Schema synced successfully!");

    // Test query
    console.log("\nTesting database...");
    const result = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
    console.log("\nTables in database:");
    result.rows.forEach((row: any) => {
      console.log(`  - ${row.name}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error syncing schema:");
    console.error(error);
    process.exit(1);
  }
}

syncSchema();
