import "server-only";
import { and, eq, lte, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { loginAttempts } from "@/lib/db/schema";

export type Attempt =
  | { kind: "login"; email: string; ipHash: string }
  | { kind: "signup"; ipHash: string }
  | { kind: "reauth"; userId: string; ipHash: string };

// What each limit counts by: logins per email, signups per IP, password re-entry per user.
function sameTarget(attempt: Attempt) {
  switch (attempt.kind) {
    case "login":
      return eq(loginAttempts.email, attempt.email);
    case "signup":
      return eq(loginAttempts.ipHash, attempt.ipHash);
    case "reauth":
      return eq(loginAttempts.userId, attempt.userId);
  }
}

// The same target as sameTarget() above, as text.
function lockName(attempt: Attempt): string {
  switch (attempt.kind) {
    case "login":
      return `login:${attempt.email}`;
    case "signup":
      return `signup:${attempt.ipHash}`;
    case "reauth":
      return `reauth:${attempt.userId}`;
  }
}

// Saves the attempt and clears rows older than 24 hours, in one transaction.
export async function insertAttempt(attempt: Attempt): Promise<number> {
  const [, , rows] = await db.batch([
    // Attempts on the same target are saved one after another. Without this, an attempt that is
    // still being saved is invisible to the next count, so extra parallel guesses get through.
    // The lock ends with the transaction; other emails, IPs and users don't wait for it.
    db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${lockName(attempt)}, 0))`),
    db.delete(loginAttempts).where(sql`${loginAttempts.createdAt} < now() - interval '24 hours'`),
    db.insert(loginAttempts).values(attempt).returning({ id: loginAttempts.id }),
  ]);
  const row = rows[0];
  if (!row) throw new Error("Attempt was not saved");
  return row.id;
}

// Counts this attempt and the ones before it. Later ones are ignored, so when many
// requests arrive at once, each one gets its own place in the queue.
export async function countAttempts(attempt: Attempt, attemptId: number, windowSeconds: number) {
  const [row] = await db
    .select({
      count: sql<number>`count(*)::int`,
      oldestAgeSeconds: sql<number>`coalesce(extract(epoch from now() - min(${loginAttempts.createdAt})), 0)::int`,
    })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.kind, attempt.kind),
        sameTarget(attempt),
        lte(loginAttempts.id, attemptId),
        sql`${loginAttempts.createdAt} > now() - make_interval(secs => ${windowSeconds})`,
      ),
    );
  if (!row) throw new Error("Attempts could not be counted");
  return row;
}

export async function deleteAttempt(attemptId: number): Promise<void> {
  await db.delete(loginAttempts).where(eq(loginAttempts.id, attemptId));
}
