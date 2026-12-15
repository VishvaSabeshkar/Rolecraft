import "server-only";
import { errors, jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export const SESSION_COOKIE = "rc_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

const secretKey = new Uint8Array(Buffer.from(env.JWT_SECRET, "base64"));

export type Session = { userId: string; tokenVersion: number };

export async function createSessionToken({ userId, tokenVersion }: Session): Promise<string> {
  return new SignJWT({ ver: tokenVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey);
}

// Checks the signature and expiry only. The caller must still compare tokenVersion
// with the database before trusting the session.
export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      // Stops a forged token from choosing a weaker algorithm (or "none").
      algorithms: ["HS256"],
      requiredClaims: ["sub", "ver", "iat", "exp"],
    });
    if (typeof payload.sub !== "string" || typeof payload.ver !== "number") return null;
    return { userId: payload.sub, tokenVersion: payload.ver };
  } catch (error) {
    // Expired, tampered or malformed token: treat as logged out.
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }
}

export async function setSessionCookie(session: Session): Promise<void> {
  const token = await createSessionToken(session);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true, // Stops JavaScript (XSS) from reading the token.
    secure: process.env.NODE_ENV === "production", // Safari drops Secure cookies on http://localhost.
    sameSite: "lax", // Stops other sites from sending the cookie with their POST requests (CSRF).
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
