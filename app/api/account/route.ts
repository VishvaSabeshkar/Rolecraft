import { handleError } from "@/lib/api/handle-error";
import { readJson } from "@/lib/api/request";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { updateProfile } from "@/lib/services/account";
import { getCurrentUser } from "@/lib/services/auth";
import { profileSchema } from "@/lib/validation/account";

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
