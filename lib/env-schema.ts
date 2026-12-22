import { z } from "zod";

// Secrets must be at least 32 random bytes so they can't be brute-forced.
const secret = (name: string) =>
  z.string().refine((value) => Buffer.from(value, "base64").length >= 32, {
    message: `${name} must be at least 32 random bytes (use: openssl rand -base64 32)`,
  });

export const envSchema = z
  .object({
    DATABASE_URL: z
      .url({
        protocol: /^postgres(ql)?$/,
        message: "DATABASE_URL must be a postgresql:// URL",
        // Stop here if it isn't a URL: the next check can't read it and would crash.
        abort: true,
      })
      // Stops an unencrypted database connection.
      .refine((value) => new URL(value).searchParams.get("sslmode") === "require", {
        message: "DATABASE_URL must include sslmode=require",
      }),
    JWT_SECRET: secret("JWT_SECRET"),
    HMAC_SECRET: secret("HMAC_SECRET"),
    GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
    GEMINI_MODEL: z.string().min(1, "GEMINI_MODEL is required"),
    APP_URL: z
      .url({ protocol: /^https?$/, message: "APP_URL must be an http(s) URL" })
      .transform((value) => value.replace(/\/+$/, "")),
    GLOBAL_DAILY_CAP: z.coerce.number().int().positive().default(200),
    AI_PROVIDER: z.enum(["gemini", "mock"]).default("gemini"),
    VERCEL_ENV: z.enum(["development", "preview", "production"]).optional(),
    VERCEL_URL: z.string().optional(),
    VERCEL_BRANCH_URL: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    // One leaked secret must not unlock both sessions and share links.
    if (env.JWT_SECRET === env.HMAC_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["HMAC_SECRET"],
        message: "HMAC_SECRET must be different from JWT_SECRET",
      });
    }
    // Stops the fake AI from ever answering real users.
    if (env.AI_PROVIDER === "mock" && env.VERCEL_ENV === "production") {
      ctx.addIssue({
        code: "custom",
        path: ["AI_PROVIDER"],
        message: "AI_PROVIDER=mock is not allowed in production",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    // prettifyError prints variable names and messages only, never the secret values.
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
