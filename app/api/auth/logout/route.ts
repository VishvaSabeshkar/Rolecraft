import { handleError } from "@/lib/api/handle-error";
import { clearSessionCookie } from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/security/origin";

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    await clearSessionCookie();
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}
