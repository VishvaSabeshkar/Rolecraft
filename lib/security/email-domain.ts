import "server-only";
import { Resolver } from "node:dns/promises";

// These two answers are certain: the domain doesn't exist, or it has no mail server.
const NO_MAIL_CODES = new Set(["ENOTFOUND", "ENODATA"]);

// Asks DNS, the internet's address book, whether a domain can receive email. This stops made-up
// addresses and typos. It doesn't prove that the person owns the address.
export async function canReceiveEmail(email: string): Promise<boolean> {
  const domain = email.slice(email.lastIndexOf("@") + 1);
  const resolver = new Resolver({ timeout: 2000, tries: 2 });
  try {
    const mailServers = await resolver.resolveMx(domain);
    // An empty name is how a domain says "I never accept email" (RFC 7505), like example.com.
    return mailServers.some((server) => server.exchange !== "");
  } catch (error) {
    const code = error instanceof Error && "code" in error ? String(error.code) : "";
    // Any other problem is a DNS outage. Real people shouldn't be locked out because of that.
    return !NO_MAIL_CODES.has(code);
  }
}
