import { handleError } from "@/lib/api/handle-error";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { getCurrentUser } from "@/lib/services/auth";
import { createShareLink, revokeShareLink } from "@/lib/services/share";

type Context = RouteContext<"/api/analyses/[id]/share">;

// Both routes: Origin → session → service. No body; the only input is the id in the URL,
// which the service checks with Zod (bad id, missing or not yours → 404).
async function requireUser(request: Request) {
  assertAllowedOrigin(request);
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");
  return user;
}

// Creates the share link, or returns the active one.
export async function POST(request: Request, { params }: Context) {
  try {
    const user = await requireUser(request);
    const { id } = await params;
    const url = await createShareLink(user.id, id);
    return Response.json({ url }, { status: 201 });
  } catch (error) {
    return handleError(error, request);
  }
}

// Revokes the share link: the old URL shows 404 from now on.
export async function DELETE(request: Request, { params }: Context) {
  try {
    const user = await requireUser(request);
    const { id } = await params;
    await revokeShareLink(user.id, id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleError(error, request);
  }
}
