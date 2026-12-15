import "server-only";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

const allowedOrigins = new Set([new URL(env.APP_URL).origin]);

// Preview deployments get their own generated addresses.
if (env.VERCEL_ENV === "preview") {
  for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL]) {
    if (host) allowedOrigins.add(`https://${host}`);
  }
}

// Stops other websites from making a logged-in visitor's browser change data here (CSRF).
// A missing Origin is refused too: browsers always send it on POST, PATCH and DELETE.
export function assertAllowedOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (!origin || !allowedOrigins.has(origin)) {
    throw new AppError("FORBIDDEN_ORIGIN", 403, "This request isn't allowed.");
  }
}
