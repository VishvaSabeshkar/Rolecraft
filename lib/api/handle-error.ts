import "server-only";
import { randomUUID } from "node:crypto";
import { AppError } from "@/lib/errors";

// Turns any thrown error into a safe JSON response. Every API route ends with this.
export function handleError(error: unknown, request: Request): Response {
  const route = `${request.method} ${new URL(request.url).pathname}`;
  // Vercel gives every request an id; locally we make our own.
  const requestId = request.headers.get("x-vercel-id") ?? randomUUID();

  if (error instanceof AppError) {
    console.warn({ code: error.code, route, requestId });
    return Response.json(
      { error: { ...error.details, code: error.code, message: error.message } },
      { status: error.status, headers: error.headers },
    );
  }

  console.error({ code: "INTERNAL", route, requestId, ...describeError(error) });
  return Response.json(
    { error: { code: "INTERNAL", message: "Something went wrong. Please try again." } },
    { status: 500 },
  );
}

// Leaves out the error message on purpose: a failed database query puts its values
// (emails, password hashes) in the message, and those must never reach the logs.
function describeError(error: unknown) {
  if (!(error instanceof Error)) return { name: typeof error };

  const cause = error.cause;
  const causeCode = cause instanceof Error && "code" in cause ? String(cause.code) : undefined;
  const stack = error.stack
    ?.split("\n")
    .filter((line) => line.startsWith("    at "))
    .slice(0, 5)
    .map((line) => line.trim());

  return { name: error.name, causeCode, stack };
}
