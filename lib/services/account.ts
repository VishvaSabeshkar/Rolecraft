import "server-only";
import { findUserCreatedAt } from "@/lib/db/queries/users";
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
