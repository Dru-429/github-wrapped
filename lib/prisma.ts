import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated/prisma/client"

const globalForPrisma = globalThis as typeof globalThis & {
  wrappedStatsPrisma?: PrismaClient
}

export function getPrisma(): PrismaClient {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to use Prisma")
  }

  return (globalForPrisma.wrappedStatsPrisma ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 7_000 }, { schema: "wrapped_stats" }),
  }))
}
