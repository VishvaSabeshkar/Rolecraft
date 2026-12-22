import { z } from "zod";

// Zod normally tests whether it may use eval() to build faster validators. Our
// Content-Security-Policy blocks eval, so in the browser every test would be reported as a
// violation. "jitless" skips it. Schemas that run in the browser import z from this file.
if (typeof window !== "undefined") z.config({ jitless: true });

export { z };
