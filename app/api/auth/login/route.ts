import { handleError } from "@/lib/api/handle-error";
import { getClientIp, readJson } from "@/lib/api/request";
import { setSessionCookie } from "@/lib/auth/session";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { login } from "@/lib/services/auth";
import { loginSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const input = await readJson(request, loginSchema);
    const { user, session } = await login(input, getClientIp(request));
    await setSessionCookie(session);
    return Response.json({ user });
  } catch (error) {
    return handleError(error, request);
  }
}
