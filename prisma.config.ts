import "dotenv/config"
import { defineConfig } from "prisma/config"

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL
const migrationUrl = connectionString ? new URL(connectionString) : undefined
migrationUrl?.searchParams.set("schema", "wrapped_stats")

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: migrationUrl?.toString() },
})
