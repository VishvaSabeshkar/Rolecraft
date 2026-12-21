import { handleError } from "@/lib/api/handle-error";
import { getClientIp, readJson } from "@/lib/api/request";
import { setSessionCookie } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { changePassword } from "@/lib/services/account";
import { getCurrentUser } from "@/lib/services/auth";
import { changePasswordSchema } from "@/lib/validation/account";

// Changes the password. Origin → session → Zod → service (reauth limit, bcrypt) →
// a new cookie so this device stays logged in → 204. Other devices are logged out.
export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");

    const input = await readJson(request, changePasswordSchema);
    const session = await changePassword(user.id, input, getClientIp(request));
    await setSessionCookie(session);
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}
