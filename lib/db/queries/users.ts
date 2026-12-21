import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

// For login only: the one query that reads the password hash.
export async function findUserByEmail(email: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      avatar: users.avatar,
      passwordHash: users.passwordHash,
      tokenVersion: users.tokenVersion,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return user ?? null;
}

// For checking a session on every private page and API request.
export async function findUserById(id: string) {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      avatar: users.avatar,
      tokenVersion: users.tokenVersion,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return user ?? null;
}

// Returns null when the email is already registered. The database decides this in one step,
// so two signups at the same moment can't both create an account.
export async function insertUser(input: { name: string; email: string; passwordHash: string }) {
  const [user] = await db
    .insert(users)
    .values(input)
    .onConflictDoNothing({ target: users.email })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      avatar: users.avatar,
      tokenVersion: users.tokenVersion,
    });
  return user ?? null;
}

// Account → Profile: the "member since" date.
export async function findUserCreatedAt(id: string) {
  const [row] = await db
    .select({ createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return row?.createdAt ?? null;
}

// Profile edits (name and/or avatar). Only the fields that were sent are changed.
export async function updateUserProfile(id: string, changes: { name?: string; avatar?: string }) {
  await db.update(users).set(changes).where(eq(users.id, id));
}

// Security → change password: the current hash, to check the password typed in.
export async function findPasswordHashById(id: string) {
  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return row?.passwordHash ?? null;
}

// Saves a new password hash and bumps token_version in the same statement, so every
// session made before this moment stops working. Returns the new version.
export async function updatePasswordHash(id: string, passwordHash: string) {
  const [row] = await db
    .update(users)
    .set({ passwordHash, tokenVersion: sql`${users.tokenVersion} + 1` })
    .where(eq(users.id, id))
    .returning({ tokenVersion: users.tokenVersion });
  if (!row) throw new Error("User not found");
  return row.tokenVersion;
}

// Security → log out other devices: bump token_version only. Returns the new version.
export async function bumpTokenVersion(id: string) {
  const [row] = await db
    .update(users)
    .set({ tokenVersion: sql`${users.tokenVersion} + 1` })
    .where(eq(users.id, id))
    .returning({ tokenVersion: users.tokenVersion });
  if (!row) throw new Error("User not found");
  return row.tokenVersion;
}

// Your data → delete account. ON DELETE CASCADE removes the user's analyses, share links
// and daily usage rows with it (database.md §2). false if there was no such user.
export async function deleteUserById(id: string) {
  const deleted = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
  return deleted.length > 0;
}
