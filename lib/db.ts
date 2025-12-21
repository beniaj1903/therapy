import { PrismaClient } from "../generated/prisma";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  try {
    // Get database URL from env or use default local SQLite
    const databaseUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
    const authToken = process.env.DATABASE_AUTH_TOKEN;

    console.log("Initializing Prisma Client...");
    console.log("Database URL:", databaseUrl.replace(/:[^:@]+@/, ":****@")); // Mask sensitive parts
    console.log("Auth Token present:", !!authToken);
    console.log("Auth Token length:", authToken?.length || 0);

    // Always use libSQL adapter (supports both local SQLite and remote Turso)
    const adapter = new PrismaLibSql({
      url: databaseUrl,
      authToken: authToken
    });

    console.log("LibSQL adapter created successfully");

    const client = new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });

    console.log("Prisma Client created successfully");

    return client;
  } catch (error) {
    console.error("Error creating Prisma Client:", error);
    throw error;
  }
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
