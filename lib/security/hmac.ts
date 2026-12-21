import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";

const secretKey = Buffer.from(env.HMAC_SECRET, "base64");

// Private on purpose: callers use the named helpers below, so every use has its own
// prefix and a hash made for one purpose can never be reused for another.
function hmacSha256(message: string): Buffer {
  return createHmac("sha256", secretKey).update(message).digest();
}

// Stops a leaked database from revealing visitors' IP addresses.
// A plain hash isn't enough: there are only ~4 billion IPv4 addresses to guess.
export function hashIp(ip: string): string {
  return hmacSha256(`ip:${ip}`).toString("hex");
}

// "v1" lets us change the token format later without old links verifying by accident.
function signShareId(shareId: string): string {
  return hmacSha256(`share:v1:${shareId}`).toString("base64url");
}

// Share link token: "{shareId}.{signature}". Only the server can make a valid signature,
// so nobody can build a link by guessing or editing an id.
export function createShareToken(shareId: string): string {
  return `${shareId}.${signShareId(shareId)}`;
}

// Returns the share id if the signature is ours, otherwise null.
export function readShareToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [shareId, signature] = parts as [string, string];

  const given = Buffer.from(signature, "utf8");
  const expected = Buffer.from(signShareId(shareId), "utf8");
  // timingSafeEqual throws on different lengths, so check that first.
  // Constant-time compare: the response time doesn't reveal how many characters were right.
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return shareId;
}
