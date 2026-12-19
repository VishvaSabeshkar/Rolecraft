import "server-only";
import { analyzeWithGemini } from "@/lib/ai/gemini";
import { analyzeWithMock } from "@/lib/ai/mock";
import { deleteOldAnalyses, insertAnalysis } from "@/lib/db/queries/analyses";
import {
  deleteOldUsage,
  findTodayUsage,
  releaseGlobalSlot,
  releaseUserSlot,
  reserveGlobalSlot,
  reserveUserSlot,
} from "@/lib/db/queries/usage";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import type { AnalyzeInput } from "@/lib/validation/analyze";
import { colomboMidnightAfter, DAILY_LIMIT, toUsage, type Usage } from "./usage";

// The shape the API returns (api-guide.md §2).
export type Analysis = {
  id: string;
  jobTitle: string | null;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  tips: string[];
  createdAt: string;
};

const KEEP_ANALYSES_MONTHS = 12;
const KEEP_USAGE_DAYS = 7;

// The fake AI is only used when AI_PROVIDER=mock, which lib/env-schema.ts refuses in production.
const runAi = env.AI_PROVIDER === "mock" ? analyzeWithMock : analyzeWithGemini;

// Reserve slots → ask the AI → save the result. If anything after the reservation fails,
// the slots are given back, so a failed attempt never counts against the user.
export async function analyze(
  userId: string,
  input: AnalyzeInput,
): Promise<{ analysis: Analysis; usage: Usage }> {
  const slot = await reserveUserSlot(userId, DAILY_LIMIT);
  if (!slot) {
    const { day } = await findTodayUsage(userId);
    throw new AppError("LIMIT_REACHED", 429, "You've used today's 2 free analyses.", {
      details: { resetsAt: colomboMidnightAfter(day) },
    });
  }

  // Site-wide cap: protects the shared free Gemini quota from running out mid-day.
  if (!(await reserveGlobalSlot(slot.day, env.GLOBAL_DAILY_CAP))) {
    await releaseUserSlot(userId, slot.day);
    throw new AppError("AI_UNAVAILABLE", 503, "RoleCraft is busy today. Try again tomorrow.");
  }

  let saved;
  try {
    const { result, model } = await runAi(input);
    // Only the job title and the result are saved. The CV and job description are not.
    saved = await insertAnalysis({ userId, jobTitle: input.jobTitle, ...result, model });
  } catch (error) {
    await releaseSlots(userId, slot.day);
    throw error;
  }

  await cleanUpOldRows();
  return {
    analysis: { ...saved, createdAt: saved.createdAt.toISOString() },
    usage: toUsage(slot.day, slot.count),
  };
}

// Releases by the reserved day, not "today": the day may have changed at midnight.
async function releaseSlots(userId: string, day: string): Promise<void> {
  const results = await Promise.allSettled([releaseUserSlot(userId, day), releaseGlobalSlot(day)]);
  // The original error matters more; a slot that can't be released is lost (rare, accepted).
  if (results.some((r) => r.status === "rejected")) {
    console.warn({ code: "USAGE_RELEASE_FAILED" });
  }
}

// Retention runs on write (no cron needed). A failure here must not fail the user's analysis.
async function cleanUpOldRows(): Promise<void> {
  const results = await Promise.allSettled([
    deleteOldAnalyses(KEEP_ANALYSES_MONTHS),
    deleteOldUsage(KEEP_USAGE_DAYS),
  ]);
  if (results.some((r) => r.status === "rejected")) {
    console.warn({ code: "RETENTION_CLEANUP_FAILED" });
  }
}
