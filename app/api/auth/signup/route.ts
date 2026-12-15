import { handleError } from "@/lib/api/handle-error";
import { getClientIp, readJson } from "@/lib/api/request";
import { setSessionCookie } from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { signup } from "@/lib/services/auth";
import { signupSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const input = await readJson(request, signupSchema);
    const { user, session } = await signup(input, getClientIp(request));
    await setSessionCookie(session);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return handleError(error, request);
  }
}
