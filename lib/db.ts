import { PrismaClient } from "../generated/prisma";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  (() => {
    // Check if we're using Turso (libSQL) in production
    const databaseUrl = process.env.DATABASE_URL || "";
    const isLibSQL = databaseUrl.startsWith("libsql://") || databaseUrl.startsWith("http://") || databaseUrl.startsWith("https://");

    if (isLibSQL) {
      // Use libSQL adapter for Turso
      const libsql = createClient({
        url: databaseUrl,
        authToken: process.env.DATABASE_AUTH_TOKEN,
      });

      const adapter = new PrismaLibSQL(libsql);
      return new PrismaClient({ adapter });
    }

    // Use default SQLite for local development
    return new PrismaClient();
  })();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
