import { beforeEach, describe, expect, it, vi } from "vitest";
import { canReceiveEmail } from "@/lib/security/email-domain";

// A fake DNS, so this test needs no internet.
const resolveMx = vi.hoisted(() => vi.fn());
vi.mock("node:dns/promises", () => ({
  Resolver: class {
    resolveMx = resolveMx;
  },
}));

const dnsError = (code: string) => Object.assign(new Error(code), { code });

beforeEach(() => {
  resolveMx.mockReset();
});

describe("canReceiveEmail", () => {
  it("accepts a domain with a mail server, and asks only about the domain", async () => {
    resolveMx.mockResolvedValue([{ exchange: "mail.sliit.lk", priority: 10 }]);
    expect(await canReceiveEmail("nimal@sliit.lk")).toBe(true);
    // The name in front of the @ never leaves our server.
    expect(resolveMx).toHaveBeenCalledExactlyOnceWith("sliit.lk");
  });

  it("refuses a domain that says it never accepts email, like example.com", async () => {
    resolveMx.mockResolvedValue([{ exchange: "", priority: 0 }]);
    expect(await canReceiveEmail("nimal@example.com")).toBe(false);
  });

  it.each([
    ["doesn't exist", "ENOTFOUND"],
    ["has no mail server", "ENODATA"],
  ])("refuses a domain that %s", async (_reason, code) => {
    resolveMx.mockRejectedValue(dnsError(code));
    expect(await canReceiveEmail("nimal@gmial.cmo")).toBe(false);
  });

  it.each(["ETIMEOUT", "ESERVFAIL", "ECONNREFUSED"])(
    "lets people sign up when DNS itself is broken (%s)",
    async (code) => {
      resolveMx.mockRejectedValue(dnsError(code));
      expect(await canReceiveEmail("nimal@gmail.com")).toBe(true);
    },
  );
});
