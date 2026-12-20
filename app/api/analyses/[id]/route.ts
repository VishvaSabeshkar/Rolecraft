import { handleError } from "@/lib/api/handle-error";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { deleteAnalysis } from "@/lib/services/analysis";
import { getCurrentUser } from "@/lib/services/auth";

// Deletes one of the user's analyses. No body, so no readJson: the only input is the id
// in the URL, which the service checks with Zod (bad id, missing or not yours → 404).
export async function DELETE(request: Request, { params }: RouteContext<"/api/analyses/[id]">) {
  try {
    assertAllowedOrigin(request);
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");

    const { id } = await params;
    await deleteAnalysis(user.id, id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}
