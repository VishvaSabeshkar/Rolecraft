import { handleError } from "@/lib/api/handle-error";
import { getClientIp, readJson } from "@/lib/api/request";
import { clearSessionCookie } from "@/lib/auth/session";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { deleteAccount, updateProfile } from "@/lib/services/account";
import { getCurrentUser } from "@/lib/services/auth";
import { deleteAccountSchema, profileSchema } from "@/lib/validation/account";

// Updates the logged-in user's name and/or avatar emoji.
// Origin → session (before reading the body) → Zod → service → 204.
export async function PATCH(request: Request) {
  try {
    assertAllowedOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");

    const input = await readJson(request, profileSchema);
    await updateProfile(user.id, input);
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}

// Deletes the account and everything in it, after the password is re-entered.
// Origin → session → Zod → service (reauth limit, bcrypt, cascade delete) → clear cookie → 204.
export async function DELETE(request: Request) {
  try {
    assertAllowedOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");

    const input = await readJson(request, deleteAccountSchema);
    await deleteAccount(user.id, input, getClientIp(request));
    await clearSessionCookie();
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}
