import "server-only";
import {
  countAttempts,
  deleteAttempt,
  insertAttempt,
  type Attempt,
} from "@/lib/db/queries/login-attempts";
import { AppError } from "@/lib/errors";

const MINUTE = 60;

const LIMITS = {
  login: { max: 5, windowSeconds: 15 * MINUTE },
  signup: { max: 5, windowSeconds: 60 * MINUTE },
  reauth: { max: 5, windowSeconds: 15 * MINUTE },
} as const;

// Stops password guessing and mass signups.
// The attempt is saved BEFORE it is counted: counting first would let 100 parallel
// requests all see "0 attempts" and all get through.
export async function startAttempt(attempt: Attempt): Promise<number> {
  const { max, windowSeconds } = LIMITS[attempt.kind];
  const attemptId = await insertAttempt(attempt);
  const { count, oldestAgeSeconds } = await countAttempts(attempt, attemptId, windowSeconds);

  if (count > max) {
    // Blocked tries don't count, so the block ends when the window ends.
    await deleteAttempt(attemptId);
    const retryAfter = Math.max(1, windowSeconds - oldestAgeSeconds);
    throw new AppError(
      "RATE_LIMITED",
      429,
      `Too many attempts. Try again in ${Math.ceil(retryAfter / MINUTE)} min.`,
      { headers: { "Retry-After": String(retryAfter) } },
    );
  }
  return attemptId;
}

// Call after a correct password: only failures count toward the limit.
export async function forgiveAttempt(attemptId: number): Promise<void> {
  await deleteAttempt(attemptId);
}
