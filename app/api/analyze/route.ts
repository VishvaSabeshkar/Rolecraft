import { handleError } from "@/lib/api/handle-error";
import { readJson } from "@/lib/api/request";
import { AppError } from "@/lib/errors";
import { assertAllowedOrigin } from "@/lib/security/origin";
import { analyze } from "@/lib/services/analysis";
import { getCurrentUser } from "@/lib/services/auth";
import { analyzeSchema } from "@/lib/validation/analyze";

// Vercel stops this function after 60s. The AI has its own 45s deadline inside that,
// so there is always time left to give the usage slot back and answer.
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    // Checked before reading the body, so logged-out requests are refused cheaply.
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHENTICATED", 401, "Please log in again.");

    const input = await readJson(request, analyzeSchema);
    const result = await analyze(user.id, input);
    return Response.json(result, { status: 201 });
  } catch (error) {
    return handleError(error, request);
  }
}
