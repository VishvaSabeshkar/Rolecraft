import { handleError } from "@/lib/api/handle-error";
import { setSessionCookie } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { logOutOtherDevices } from "@/lib/services/account";
import { getCurrentUser } from "@/lib/services/auth";

// Logs out every other device: token_version goes up, so all older session cookies fail.
// This device gets a fresh cookie with the new version and stays logged in. No body → 204.
export async function DELETE(request: Request) {
  try {
    assertAllowedOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");

    await setSessionCookie(await logOutOtherDevices(user.id));
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}
