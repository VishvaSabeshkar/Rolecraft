import "server-only";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { usageDaily, usageGlobal } from "@/lib/db/schema";

// Today's date in Sri Lanka, worked out by Postgres so every server uses the same clock.
const colomboToday = sql`(now() AT TIME ZONE 'Asia/Colombo')::date`;

// Takes one of the user's daily analyses in a single statement, so two parallel clicks
// can't both get the last one. Returns null when the limit is already used up.
// The returned day is the one to release later (it may no longer be "today" by then).
export async function reserveUserSlot(
  userId: string,
  limit: number,
): Promise<{ day: string; count: number } | null> {
  const [row] = await db
    .insert(usageDaily)
    .values({ userId, day: colomboToday, count: 1 })
    .onConflictDoUpdate({
      target: [usageDaily.userId, usageDaily.day],
      set: { count: sql`${usageDaily.count} + 1` },
      setWhere: sql`${usageDaily.count} < ${limit}`,
    })
    .returning({ day: usageDaily.day, count: usageDaily.count });
  return row ?? null;
}

// Same idea for the site-wide cap that protects the shared Gemini quota.
// Uses the user's reserved day, so both counters always agree on the date.
export async function reserveGlobalSlot(day: string, cap: number): Promise<boolean> {
  const rows = await db
    .insert(usageGlobal)
    .values({ day, count: 1 })
    .onConflictDoUpdate({
      target: usageGlobal.day,
      set: { count: sql`${usageGlobal.count} + 1` },
      setWhere: sql`${usageGlobal.count} < ${cap}`,
    })
    .returning({ day: usageGlobal.day });
  return rows.length > 0;
}

// Gives a slot back when the AI fails, so a failed attempt doesn't count.
export async function releaseUserSlot(userId: string, day: string): Promise<void> {
  await db
    .update(usageDaily)
    .set({ count: sql`${usageDaily.count} - 1` })
    .where(and(eq(usageDaily.userId, userId), eq(usageDaily.day, day), gt(usageDaily.count, 0)));
}

export async function releaseGlobalSlot(day: string): Promise<void> {
  await db
    .update(usageGlobal)
    .set({ count: sql`${usageGlobal.count} - 1` })
    .where(and(eq(usageGlobal.day, day), gt(usageGlobal.count, 0)));
}

// For the dashboard counter: today's date (Colombo) and how many analyses the user has used.
export async function findTodayUsage(userId: string): Promise<{ day: string; used: number }> {
  const [row] = await db
    .select({
      day: sql<string>`${colomboToday}::text`,
      used: sql<number>`coalesce(max(${usageDaily.count}), 0)::int`,
    })
    .from(usageDaily)
    .where(and(eq(usageDaily.userId, userId), eq(usageDaily.day, colomboToday)));
  // An aggregate without GROUP BY always returns exactly one row.
  return row!;
}

// Retention: usage rows are only needed for a few days.
export async function deleteOldUsage(keepDays: number): Promise<void> {
  const cutoff = sql`${colomboToday} - ${keepDays}::int`;
  await db.delete(usageDaily).where(lt(usageDaily.day, cutoff));
  await db.delete(usageGlobal).where(lt(usageGlobal.day, cutoff));
}
