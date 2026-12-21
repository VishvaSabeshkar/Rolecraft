import "server-only";
import { and, desc, eq, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { analyses } from "@/lib/db/schema";

type NewAnalysis = Omit<typeof analyses.$inferInsert, "id" | "createdAt">;

// The columns that may leave the server: no user_id and no model name.
const publicColumns = {
  id: analyses.id,
  jobTitle: analyses.jobTitle,
  score: analyses.score,
  matchedSkills: analyses.matchedSkills,
  missingSkills: analyses.missingSkills,
  tips: analyses.tips,
  createdAt: analyses.createdAt,
};

// Saves only the job title and the AI result. The CV and job description are never stored.
export async function insertAnalysis(values: NewAnalysis) {
  const [row] = await db.insert(analyses).values(values).returning(publicColumns);
  // INSERT ... RETURNING always gives back the row it inserted.
  return row!;
}

// History list: only what the list shows, newest first (uses the (user_id, created_at DESC) index).
export async function findAnalysesByUser(userId: string) {
  return db
    .select({
      id: analyses.id,
      jobTitle: analyses.jobTitle,
      score: analyses.score,
      createdAt: analyses.createdAt,
    })
    .from(analyses)
    .where(eq(analyses.userId, userId))
    .orderBy(desc(analyses.createdAt));
}

// user_id is part of the WHERE, so another user's analysis is "not found", exactly like a
// missing one. Nobody can learn that someone else's id exists (security.md §11).
export async function findAnalysisForUser(userId: string, id: string) {
  const [row] = await db
    .select(publicColumns)
    .from(analyses)
    .where(and(eq(analyses.id, id), eq(analyses.userId, userId)))
    .limit(1);
  return row ?? null;
}

// Same owner rule for deletes. Returns false when nothing matched (missing or not yours).
// Its share link goes too (ON DELETE CASCADE).
export async function deleteAnalysisForUser(userId: string, id: string): Promise<boolean> {
  const deleted = await db
    .delete(analyses)
    .where(and(eq(analyses.id, id), eq(analyses.userId, userId)))
    .returning({ id: analyses.id });
  return deleted.length > 0;
}

// Retention: results (and their share links, by cascade) are kept for a limited time.
export async function deleteOldAnalyses(keepMonths: number): Promise<void> {
  await db
    .delete(analyses)
    .where(lt(analyses.createdAt, sql`now() - make_interval(months => ${keepMonths}::int)`));
}

// Your data → download: every analysis of this user with all its public columns, newest first.
export async function findFullAnalysesByUser(userId: string) {
  return db
    .select(publicColumns)
    .from(analyses)
    .where(eq(analyses.userId, userId))
    .orderBy(desc(analyses.createdAt));
}
