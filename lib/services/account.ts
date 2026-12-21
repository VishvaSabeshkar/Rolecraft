import "server-only";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { Session } from "@/lib/auth/session";
import {
  bumpTokenVersion,
  findPasswordHashById,
  findUserCreatedAt,
  updatePasswordHash,
  updateUserProfile,
} from "@/lib/db/queries/users";
import { AppError } from "@/lib/errors";
import { hashIp } from "@/lib/security/hmac";
import { forgiveAttempt, startAttempt } from "@/lib/security/rate-limit";
import type { ChangePasswordInput, ProfileInput } from "@/lib/validation/account";
import { listAnalyses } from "./analysis";
import { listShareLinks } from "./share";

export type AccountOverview = {
  memberSince: string | null;
  analyses: number;
  bestScore: number | null;
  activeLinks: number;
};

// Numbers for the profile header. Three small reads, run at the same time.
export async function getAccountOverview(userId: string): Promise<AccountOverview> {
  const [createdAt, items, links] = await Promise.all([
    findUserCreatedAt(userId),
    listAnalyses(userId),
    listShareLinks(userId),
  ]);
  return {
    memberSince: createdAt?.toISOString() ?? null,
    analyses: items.length,
    bestScore: items.length ? Math.max(...items.map((item) => item.score)) : null,
    activeLinks: links.length,
  };
}

// Saves a new name and/or avatar. The input was already checked by profileSchema.
export async function updateProfile(userId: string, input: ProfileInput): Promise<void> {
  await updateUserProfile(userId, input);
}

// Change password. Re-entering the current password proves it's really you (a session cookie
// left open on a shared computer isn't enough). Wrong guesses count toward the reauth limit:
// 5 per 15 minutes per user. Returns the new session for THIS device; every other session
// stops working because token_version went up.
export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
  ip: string,
): Promise<Session> {
  const attemptId = await startAttempt({ kind: "reauth", userId, ipHash: hashIp(ip) });

  const passwordHash = await findPasswordHashById(userId);
  if (!(await verifyPassword(input.currentPassword, passwordHash))) {
    // 400, not 401: the user IS logged in, they just typed the wrong current password.
    throw new AppError("VALIDATION_ERROR", 400, "Please check the form.", {
      details: { fields: { currentPassword: "That isn't your current password." } },
    });
  }

  await forgiveAttempt(attemptId);
  const tokenVersion = await updatePasswordHash(userId, await hashPassword(input.newPassword));
  return { userId, tokenVersion };
}

// Log out other devices: bump token_version, then give THIS device a fresh session.
export async function logOutOtherDevices(userId: string): Promise<Session> {
  const tokenVersion = await bumpTokenVersion(userId);
  return { userId, tokenVersion };
}
