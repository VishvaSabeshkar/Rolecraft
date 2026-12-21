import "server-only";
import { and, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { analyses, shareLinks } from "@/lib/db/schema";

// Every owner query has user_id in its WHERE, so someone else's analysis is "not found"
// (security.md §11).
const ownedBy = (userId: string, analysisId: string) =>
  and(eq(shareLinks.analysisId, analysisId), eq(shareLinks.userId, userId));

// The owner's active (not revoked) link for one analysis, or null.
export async function findActiveShareLink(userId: string, analysisId: string) {
  const [row] = await db
    .select({ id: shareLinks.id })
    .from(shareLinks)
    .where(and(ownedBy(userId, analysisId), isNull(shareLinks.revokedAt)))
    .limit(1);
  return row ?? null;
}

// One transaction (db.batch, since the Neon HTTP driver has no interactive transactions):
// 1. delete a revoked link (analysis_id is UNIQUE, so it must go before a new one fits),
// 2. insert a new link, copying analysis_id and user_id FROM the user's own analysis row.
//    Someone else's analysis gives no row to copy, so nothing is inserted.
// Returns null when nothing was inserted: not the user's analysis, or a parallel request
// created the link first (ON CONFLICT DO NOTHING).
export async function insertShareLink(userId: string, analysisId: string) {
  const [, inserted] = await db.batch([
    db.delete(shareLinks).where(and(ownedBy(userId, analysisId), isNotNull(shareLinks.revokedAt))),
    db
      .insert(shareLinks)
      .select(
        db
          // Drizzle needs every column, in table order. The extra ones get the defaults.
          .select({
            id: sql<string>`gen_random_uuid()`.as("id"),
            analysisId: analyses.id,
            userId: analyses.userId,
            revokedAt: sql<Date | null>`null`.as("revoked_at"),
            createdAt: sql<Date>`now()`.as("created_at"),
          })
          .from(analyses)
          .where(and(eq(analyses.id, analysisId), eq(analyses.userId, userId))),
      )
      .onConflictDoNothing({ target: shareLinks.analysisId })
      .returning({ id: shareLinks.id }),
  ]);
  return inserted[0] ?? null;
}

// Revoke = set revoked_at (the row stays, so the old token keeps failing with 404).
// false when there was no active link of this user's to revoke.
export async function revokeShareLinkForUser(userId: string, analysisId: string) {
  const revoked = await db
    .update(shareLinks)
    .set({ revokedAt: new Date() })
    .where(and(ownedBy(userId, analysisId), isNull(shareLinks.revokedAt)))
    .returning({ id: shareLinks.id });
  return revoked.length > 0;
}

// Public read for /r/[token]: only the report columns. No user_id, name, email or analysis id.
export async function findSharedAnalysis(shareId: string) {
  const [row] = await db
    .select({
      jobTitle: analyses.jobTitle,
      score: analyses.score,
      matchedSkills: analyses.matchedSkills,
      missingSkills: analyses.missingSkills,
      tips: analyses.tips,
    })
    .from(shareLinks)
    .innerJoin(analyses, eq(analyses.id, shareLinks.analysisId))
    .where(and(eq(shareLinks.id, shareId), isNull(shareLinks.revokedAt)))
    .limit(1);
  return row ?? null;
}

// Account → Shared links: every active link of this user, newest first, with its analysis title.
export async function findActiveShareLinksByUser(userId: string) {
  return db
    .select({
      id: shareLinks.id,
      analysisId: shareLinks.analysisId,
      createdAt: shareLinks.createdAt,
      jobTitle: analyses.jobTitle,
      score: analyses.score,
    })
    .from(shareLinks)
    .innerJoin(analyses, eq(analyses.id, shareLinks.analysisId))
    .where(and(eq(shareLinks.userId, userId), isNull(shareLinks.revokedAt)))
    .orderBy(desc(shareLinks.createdAt));
}
