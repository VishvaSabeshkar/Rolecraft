import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { handleError } from "@/lib/api/handle-error";
import { getClientIp, readJson } from "@/lib/api/request";
import { AppError } from "@/lib/errors";

const API_URL = "http://localhost:3000/api/test";
const schema = z.object({ text: z.string("Enter some text.").min(1, "Enter some text.") });

const post = (
  body: BodyInit | null,
  headers: HeadersInit = { "content-type": "application/json" },
) => new Request(API_URL, { method: "POST", body, headers });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.restoreAllMocks();
});

describe("origin check", () => {
  // The list of allowed addresses is made when the file loads, so load it fresh for each case.
  async function isAllowed(origin: string | null, env: Record<string, string> = {}) {
    for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
    vi.resetModules();
    const { assertAllowedOrigin } = await import("@/lib/security/origin");
    const request = new Request(API_URL, { method: "POST", headers: origin ? { origin } : {} });
    try {
      assertAllowedOrigin(request);
      return true;
    } catch (error) {
      expect(error).toMatchObject({ code: "FORBIDDEN_ORIGIN", status: 403 });
      return false;
    }
  }

  it("accepts our own address, even if APP_URL ends with a slash", async () => {
    expect(await isAllowed("http://localhost:3000")).toBe(true);
    const env = { APP_URL: "https://rolecraft.example/" };
    expect(await isAllowed("https://rolecraft.example", env)).toBe(true);
  });

  it.each([
    null,
    "null",
    "https://evil.example",
    "https://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3000.evil.example",
  ])("refuses the origin %j", async (origin) => {
    expect(await isAllowed(origin)).toBe(false);
  });

  it("accepts Vercel's generated addresses on a preview, but not in production", async () => {
    const env = { VERCEL_URL: "rolecraft-abc123.vercel.app", VERCEL_BRANCH_URL: "" };
    const preview = `https://${env.VERCEL_URL}`;
    expect(await isAllowed(preview, { ...env, VERCEL_ENV: "preview" })).toBe(true);
    const production = { ...env, VERCEL_ENV: "production", AI_PROVIDER: "gemini" };
    expect(await isAllowed(preview, production)).toBe(false);
  });
});

describe("reading the request body", () => {
  it("returns the checked data, without fields we didn't ask for", async () => {
    const body = JSON.stringify({ text: "hello", isAdmin: true });
    expect(await readJson(post(body), schema)).toEqual({ text: "hello" });
  });

  it("refuses anything that isn't sent as JSON", async () => {
    const request = post('{"text":"hello"}', { "content-type": "text/plain" });
    await expect(readJson(request, schema)).rejects.toMatchObject({ status: 400 });
    await expect(readJson(post("{broken"), schema)).rejects.toMatchObject({ status: 400 });
    await expect(readJson(post(null), schema)).rejects.toMatchObject({ status: 400 });
  });

  it("says which field is wrong", async () => {
    await expect(readJson(post("{}"), schema)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
      details: { fields: { text: "Enter some text." } },
    });
  });

  it("accepts exactly 128 KB and refuses one byte more", async () => {
    const emptyBody = JSON.stringify({ text: "" }).length;
    const bodyOf = (bytes: number) => JSON.stringify({ text: "a".repeat(bytes - emptyBody) });
    const limit = 128 * 1024;
    await expect(readJson(post(bodyOf(limit)), schema)).resolves.toBeDefined();
    await expect(readJson(post(bodyOf(limit + 1)), schema)).rejects.toMatchObject({ status: 413 });
  });

  it("stops reading an endless upload that lies about its size", async () => {
    let chunksSent = 0;
    const endless = new ReadableStream({
      pull(controller) {
        chunksSent++;
        controller.enqueue(new Uint8Array(16 * 1024));
      },
    });
    const request = new Request(API_URL, {
      method: "POST",
      body: endless,
      headers: { "content-type": "application/json", "content-length": "10" },
      duplex: "half",
    } as RequestInit);
    await expect(readJson(request, schema)).rejects.toMatchObject({ code: "PAYLOAD_TOO_LARGE" });
    expect(chunksSent).toBeLessThan(20);
  });

  it("fits the longest allowed CV and job description in Sinhala", async () => {
    const text = "ක".repeat(15_000 + 8_000);
    expect(await readJson(post(JSON.stringify({ text })), schema)).toEqual({ text });
  });
});

describe("visitor's IP address", () => {
  it("uses the first address Vercel gives, then the backup header", () => {
    const ipOf = (headers: HeadersInit) => getClientIp(new Request(API_URL, { headers }));
    expect(ipOf({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })).toBe("203.0.113.7");
    expect(ipOf({ "x-real-ip": "203.0.113.8" })).toBe("203.0.113.8");
    expect(ipOf({})).toBe("unknown");
  });
});

describe("error answers", () => {
  it("sends the code, message, details and headers of an expected error", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = new AppError("RATE_LIMITED", 429, "Slow down.", {
      headers: { "Retry-After": "60" },
    });
    const response = handleError(error, post("{}"));
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(await response.json()).toEqual({
      error: { code: "RATE_LIMITED", message: "Slow down." },
    });
  });

  it("never shows or logs the text of an unexpected error", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = handleError(new Error("failed for nimal@example.com"), post("{}"));
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("nimal@example.com");
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toContain("nimal@example.com");
  });
});
