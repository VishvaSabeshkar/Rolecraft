import "server-only";
import { findTodayUsage } from "@/lib/db/queries/usage";

export const DAILY_LIMIT = 2;

// What the dashboard and the API show: "1 of 2 left · resets at 00:00 Sri Lanka time".
export type Usage = { used: number; limit: typeof DAILY_LIMIT; resetsAt: string };

// Sri Lanka has no daylight saving time, so its midnight is always 18:30 UTC the day before.
export function colomboMidnightAfter(day: string): string {
  const midnight = new Date(`${day}T00:00:00+05:30`);
  midnight.setUTCDate(midnight.getUTCDate() + 1);
  return midnight.toISOString();
}

export function toUsage(day: string, used: number): Usage {
  return {
    used: Math.min(used, DAILY_LIMIT),
    limit: DAILY_LIMIT,
    resetsAt: colomboMidnightAfter(day),
  };
}

// Read by the dashboard page (pages read through services, not the API).
export async function getUsage(userId: string): Promise<Usage> {
  const { day, used } = await findTodayUsage(userId);
  return toUsage(day, used);
}
