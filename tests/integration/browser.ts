import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

type Cookies = Map<string, string>;

// Remembers whose cookies belong to the request that is running, even with many at once.
const currentCookies = new AsyncLocalStorage<Cookies>();

// Stands in for cookies() from next/headers, which only works inside a real Next.js request.
export async function cookies() {
  const store = currentCookies.getStore();
  if (!store) throw new Error("cookies() was called outside browser.send()");
  return {
    get: (name: string) => (store.has(name) ? { name, value: store.get(name)! } : undefined),
    set: (name: string, value: string) => void store.set(name, value),
    delete: (name: string) => void store.delete(name),
  };
}

// The shape every function in app/api/**/route.ts has.
type Route = (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;
type Options = { method?: string; body?: unknown; id?: string; origin?: string | null };

// A pretend visitor with their own cookies and IP address. It calls the real API route
// functions directly, so the tests need no running server.
export class Browser {
  readonly cookies: Cookies = new Map();
  // Not a real address: only its hash is stored, and it keeps signup limits separate.
  readonly ip: string;

  constructor(ip = `test-${randomUUID()}`) {
    this.ip = ip;
    usedIps.add(ip);
  }

  send(route: Route, { method = "POST", body, id = "", origin }: Options = {}): Promise<Response> {
    const headers = new Headers({ "x-forwarded-for": this.ip });
    if (origin !== null) headers.set("origin", origin ?? "http://localhost:3000");
    if (body !== undefined) headers.set("content-type", "application/json");

    const request = new Request("http://localhost:3000/api/test", {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return currentCookies.run(this.cookies, () =>
      route(request, { params: Promise.resolve({ id }) }),
    );
  }
}

// Used by setup.ts to clean up after each test file.
export const usedIps = new Set<string>();

// A different domain for every test file and every run, so tests never meet each other's
// accounts, and cleaning up can't touch anyone else's. ".test" can never be a real domain.
export const TEST_EMAIL_DOMAIN = `${randomUUID()}.test`;
