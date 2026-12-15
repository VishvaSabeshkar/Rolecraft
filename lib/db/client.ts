import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "@/lib/env";
import * as schema from "./schema";

// HTTP driver: each query is one HTTPS request, which suits short-lived serverless functions.
export const db = drizzle({ client: neon(env.DATABASE_URL), schema });
