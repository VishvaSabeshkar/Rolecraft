import "server-only";
import { lt, sql } from "drizzle-orm";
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

// Retention: results (and their share links, by cascade) are kept for a limited time.
export async function deleteOldAnalyses(keepMonths: number): Promise<void> {
  await db
    .delete(analyses)
    .where(lt(analyses.createdAt, sql`now() - make_interval(months => ${keepMonths}::int)`));
}
