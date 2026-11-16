import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "@/db/schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString && process.env.NODE_ENV === "production") {
  throw new Error("DATABASE_URL is required in production.");
}

export const sql = connectionString ? neon(connectionString) : null;
export const db = connectionString ? drizzle({ client: neon(connectionString), schema }) : null;
