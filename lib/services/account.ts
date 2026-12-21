import "server-only";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { Session } from "@/lib/auth/session";
import {
  bumpTokenVersion,
  deleteUserById,
  findPasswordHashById,
  findUserCreatedAt,
  updatePasswordHash,
  updateUserProfile,
} from "@/lib/db/queries/users";
import { AppError } from "@/lib/errors";
import { hashIp } from "@/lib/security/hmac";
import { forgiveAttempt, startAttempt } from "@/lib/security/rate-limit";
import type {
  ChangePasswordInput,
  DeleteAccountInput,
  ProfileInput,
} from "@/lib/validation/account";
import { exportAnalyses, listAnalyses, type Analysis } from "./analysis";
import type { PublicUser } from "./auth";
import { listShareLinks, type ActiveShareLink } from "./share";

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
  await confirmPassword(userId, input.currentPassword, ip, "currentPassword");
  const tokenVersion = await updatePasswordHash(userId, await hashPassword(input.newPassword));
  return { userId, tokenVersion };
}

// Log out other devices: bump token_version, then give THIS device a fresh session.
export async function logOutOtherDevices(userId: string): Promise<Session> {
  const tokenVersion = await bumpTokenVersion(userId);
  return { userId, tokenVersion };
}

// Delete account. Same password check and limit as changing the password. The cascade
// takes the analyses, share links and usage rows with it; the route then clears the cookie.
export async function deleteAccount(
  userId: string,
  input: DeleteAccountInput,
  ip: string,
): Promise<void> {
  await confirmPassword(userId, input.password, ip, "password");
  await deleteUserById(userId);
}

export type DataExport = {
  exportedAt: string;
  profile: { name: string; email: string; avatar: string | null; memberSince: string | null };
  analyses: Analysis[];
  sharedLinks: Pick<ActiveShareLink, "jobTitle" | "url" | "createdAt">[];
};

// Your data → download: everything RoleCraft keeps about you, as one object.
// (Never the password hash, the token version or internal ids of other tables.)
export async function getDataExport(user: PublicUser): Promise<DataExport> {
  const [createdAt, analyses, links] = await Promise.all([
    findUserCreatedAt(user.id),
    exportAnalyses(user.id),
    listShareLinks(user.id),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    profile: {
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      memberSince: createdAt?.toISOString() ?? null,
    },
    analyses,
    sharedLinks: links.map(({ jobTitle, url, createdAt }) => ({ jobTitle, url, createdAt })),
  };
}

// Re-entering the password (change password, delete account). Wrong guesses count toward the
// reauth limit: 5 per 15 minutes per user. A correct password removes its own attempt.
// 400, not 401: the user IS logged in, they just typed the wrong password.
async function confirmPassword(userId: string, password: string, ip: string, field: string) {
  const attemptId = await startAttempt({ kind: "reauth", userId, ipHash: hashIp(ip) });
  const passwordHash = await findPasswordHashById(userId);
  if (!(await verifyPassword(password, passwordHash))) {
    throw new AppError("VALIDATION_ERROR", 400, "Please check the form.", {
      details: { fields: { [field]: "That isn't your current password." } },
    });
  }
  await forgiveAttempt(attemptId);
}
