import "server-only";
import type { z } from "zod";
import { AppError } from "@/lib/errors";

const MAX_BODY_BYTES = 128 * 1024; // 128 KB

// Reads the JSON body and checks it against a Zod schema.
// Throws an AppError that says what is wrong, so routes only ever see valid data.
export async function readJson<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    throw new AppError("VALIDATION_ERROR", 400, "Send the data as JSON.");
  }

  const text = await readText(request);
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new AppError("VALIDATION_ERROR", 400, "The data isn't valid JSON.");
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    // One message per field, so the form can show it under the right input.
    const fields: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = String(issue.path[0] ?? "form");
      fields[field] ??= issue.message;
    }
    throw new AppError("VALIDATION_ERROR", 400, "Please check the form.", { details: { fields } });
  }
  return result.data;
}

// Counts bytes while reading and stops at the limit, so a huge upload can't fill the memory.
// The Content-Length header isn't trusted: the sender can lie about it.
async function readText(request: Request): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    bytes += value.byteLength;
    if (bytes > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new AppError("PAYLOAD_TOO_LARGE", 413, "That's too much text.");
    }
    text += decoder.decode(value, { stream: true });
  }
}

// Vercel sets x-forwarded-for itself, so visitors can't fake it there.
// Without any address, everyone shares one "unknown" limit instead of having none.
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}
