import { neon } from "@neondatabase/serverless";
import { testDatabaseUrl } from "../test-env.mts";
import { EMAIL_DOMAIN } from "./fixtures";

// Runs once after all browser tests. Deletes only the accounts of this run; their analyses,
// share links and usage go with them. Signup attempts only hold a hashed fake address, and the
// app removes those itself after 24 hours.
export default async function cleanUp() {
  const sql = neon(testDatabaseUrl);
  await sql`delete from users where email like ${`%@${EMAIL_DOMAIN}`}`;
  await sql`delete from login_attempts where email like ${`%@${EMAIL_DOMAIN}`}`;
}
