import "server-only";
import { findAnalysisForUser } from "@/lib/db/queries/analyses";
import {
  findActiveShareLink,
  findActiveShareLinksByUser,
  findSharedAnalysis,
  insertShareLink,
  revokeShareLinkForUser,
} from "@/lib/db/queries/share-links";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { createShareToken, readShareToken } from "@/lib/security/hmac";
import { analysisIdSchema, shareIdSchema } from "@/lib/validation/analyses";
import type { AnalysisReport } from "./analysis";

// Same 404 for a bad id, a missing analysis and someone else's (nothing is revealed).
const notFound = () => new AppError("NOT_FOUND", 404, "This analysis doesn't exist.");

function parseAnalysisId(id: string): string {
  const parsed = analysisIdSchema.safeParse(id);
  if (!parsed.success) throw notFound();
  return parsed.data;
}

function shareUrl(shareId: string): string {
  return `${env.APP_URL}/r/${createShareToken(shareId)}`;
}

// POST /api/analyses/:id/share. One link per analysis: returns the active one if it exists,
// otherwise makes a new one (a new id, so a revoked link never comes back to life).
export async function createShareLink(userId: string, analysisId: string): Promise<string> {
  const id = parseAnalysisId(analysisId);

  const active = await findActiveShareLink(userId, id);
  if (active) return shareUrl(active.id);

  const created = await insertShareLink(userId, id);
  if (created) return shareUrl(created.id);

  // Nothing inserted: either a parallel click created the link first, or it isn't the user's.
  const winner = await findActiveShareLink(userId, id);
  if (winner) return shareUrl(winner.id);
  throw notFound();
}

// DELETE /api/analyses/:id/share. Revoking twice is fine for the owner (already stopped);
// anyone else gets 404.
export async function revokeShareLink(userId: string, analysisId: string): Promise<void> {
  const id = parseAnalysisId(analysisId);
  if (await revokeShareLinkForUser(userId, id)) return;
  if (!(await findAnalysisForUser(userId, id))) throw notFound();
}

// Read by /history/[id] (pages read through services, no GET API): the active link or null.
export async function getShareUrl(userId: string, analysisId: string): Promise<string | null> {
  const parsed = analysisIdSchema.safeParse(analysisId);
  if (!parsed.success) return null;
  const active = await findActiveShareLink(userId, parsed.data);
  return active ? shareUrl(active.id) : null;
}

// Read by /r/[token]. null for a bad signature, an unknown id or a revoked link:
// the page shows the same 404 for all three.
export async function resolveShareToken(token: string): Promise<AnalysisReport | null> {
  const shareId = readShareToken(token);
  // The signature is checked first, so a forged token never reaches the database.
  if (!shareId || !shareIdSchema.safeParse(shareId).success) return null;
  return findSharedAnalysis(shareId);
}

export type ActiveShareLink = {
  analysisId: string;
  jobTitle: string | null;
  score: number;
  createdAt: string;
  url: string;
};

// Read by /account/sharing: all of the user's live links in one place.
export async function listShareLinks(userId: string): Promise<ActiveShareLink[]> {
  const rows = await findActiveShareLinksByUser(userId);
  return rows.map((row) => ({
    analysisId: row.analysisId,
    jobTitle: row.jobTitle,
    score: row.score,
    createdAt: row.createdAt.toISOString(),
    url: shareUrl(row.id),
  }));
}
