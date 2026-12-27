import { PrismaClient } from "@prisma/client";

/**
 * PostgreSQL access via Prisma.
 * DATABASE_URL is optional for running Inviki: generation works fully
 * in the browser without a database. Saving/listing projects needs
 * DATABASE_URL (see .env.example + docker-compose.yml).
 */
export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient | null = isDatabaseConfigured
  ? (globalForPrisma.prisma ?? new PrismaClient())
  : null;

if (process.env.NODE_ENV !== "production" && prisma) {
  globalForPrisma.prisma = prisma;
}

export const DATABASE_NOT_CONFIGURED_MESSAGE =
  "Database is not connected yet. Video generation works without it. " +
  "To save projects: copy .env.example to .env, run `docker compose up -d`, " +
  "then `npm run db:migrate`, and restart the app.";
