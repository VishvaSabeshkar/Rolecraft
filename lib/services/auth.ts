import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE, verifySessionToken, type Session } from "@/lib/auth/session";
import { findUserByEmail, findUserById, insertUser } from "@/lib/db/queries/users";
import { AppError } from "@/lib/errors";
import { canReceiveEmail } from "@/lib/security/email-domain";
import { hashIp } from "@/lib/security/hmac";
import { forgiveAttempt, startAttempt } from "@/lib/security/rate-limit";
import type { LoginInput, SignupInput } from "@/lib/validation/auth";

// The only user fields that may leave the server.
export type PublicUser = { id: string; name: string; email: string; avatar: string | null };

type AuthResult = { user: PublicUser; session: Session };

function toAuthResult(row: PublicUser & { tokenVersion: number }): AuthResult {
  return {
    user: { id: row.id, name: row.name, email: row.email, avatar: row.avatar },
    session: { userId: row.id, tokenVersion: row.tokenVersion },
  };
}

export async function signup(input: SignupInput, ip: string): Promise<AuthResult> {
  // Every signup counts, even a failed one: it also slows down checking which emails exist.
  await startAttempt({ kind: "signup", ipHash: hashIp(ip) });

  if (!(await canReceiveEmail(input.email))) {
    const message = "This address can't receive email. Check the part after the @.";
    throw new AppError("VALIDATION_ERROR", 400, message, {
      details: { fields: { email: message } },
    });
  }

  const passwordHash = await hashPassword(input.password);
  const created = await insertUser({ name: input.name, email: input.email, passwordHash });
  if (!created) {
    throw new AppError("EMAIL_TAKEN", 409, "An account with this email already exists.");
  }
  return toAuthResult(created);
}

export async function login(input: LoginInput, ip: string): Promise<AuthResult> {
  const attemptId = await startAttempt({ kind: "login", email: input.email, ipHash: hashIp(ip) });

  const found = await findUserByEmail(input.email);
  // Runs even when there is no account, so both cases take the same time.
  const passwordIsCorrect = await verifyPassword(input.password, found?.passwordHash ?? null);
  if (!found || !passwordIsCorrect) {
    // Same message for both cases: never reveal which one was wrong.
    throw new AppError("INVALID_CREDENTIALS", 401, "Invalid email or password.");
  }

  await forgiveAttempt(attemptId);
  return toAuthResult(found);
}

// The full session check for private pages and API routes: cookie, signature, expiry,
// and token_version against the database. cache() runs it once per page load,
// even if several components ask.
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const found = await findUserById(session.userId);
  // An old version means the password was changed after this session was created.
  if (!found || found.tokenVersion !== session.tokenVersion) return null;
  return toAuthResult(found).user;
});
