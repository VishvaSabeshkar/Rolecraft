import "server-only";
import { parseEnv } from "./env-schema";

// The only place server code should read process.env from.
export const env = parseEnv(process.env);
