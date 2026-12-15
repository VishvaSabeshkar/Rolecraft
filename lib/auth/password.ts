import "server-only";
import { compare, hash, truncates } from "bcryptjs";

const BCRYPT_COST = 12;

// Hash of a random throwaway value, used when an email has no account.
// It must use the same cost as real hashes, or the timing would differ.
const DUMMY_HASH = "$2b$12$GsX131SqBvyDz/cg/myf4usB5gIIa.KBa3iV59c7GVO6IxOx.7iO.";

export async function hashPassword(password: string): Promise<string> {
  // bcrypt silently ignores everything after 72 bytes, so refuse instead of cutting the password.
  if (truncates(password)) {
    throw new Error("Password is longer than 72 bytes");
  }
  return hash(password, BCRYPT_COST);
}

// Pass null when the email has no account. The slow compare still runs,
// which stops attackers from finding registered emails by measuring response time.
export async function verifyPassword(
  password: string,
  passwordHash: string | null,
): Promise<boolean> {
  if (truncates(password)) return false;
  const matches = await compare(password, passwordHash ?? DUMMY_HASH);
  return passwordHash !== null && matches;
}
