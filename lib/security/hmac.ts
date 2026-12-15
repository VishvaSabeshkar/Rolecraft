import "server-only";
import { createHmac } from "node:crypto";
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
