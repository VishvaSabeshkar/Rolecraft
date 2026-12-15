// Every error code the API can return. Must match docs/api-guide.md.
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "FORBIDDEN_ORIGIN"
  | "NOT_FOUND"
  | "EMAIL_TAKEN"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "LIMIT_REACHED"
  | "AI_UNAVAILABLE"
  | "INTERNAL";

type AppErrorOptions = {
  // Extra fields for the JSON body, e.g. { fields } or { resetsAt }.
  details?: Record<string, unknown>;
  // Extra response headers, e.g. { "Retry-After": "900" }.
  headers?: Record<string, string>;
};

// An expected problem. Its message is shown to the user, so never put private data in it.
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details: Record<string, unknown>;
  readonly headers: Record<string, string>;

  constructor(code: ErrorCode, status: number, message: string, options: AppErrorOptions = {}) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = options.details ?? {};
    this.headers = options.headers ?? {};
  }
}
