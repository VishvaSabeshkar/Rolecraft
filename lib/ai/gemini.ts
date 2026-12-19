import "server-only";
import { ApiError, GoogleGenAI, ThinkingLevel } from "@google/genai";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";
import type { AnalyzeInput } from "@/lib/validation/analyze";
import { buildUserPrompt, SYSTEM_INSTRUCTION } from "./prompt";
import { geminiResponseSchema, parseAnalysisResult, type AnalysisResult } from "./result-schema";

// One deadline for the first call AND the retry, so we finish well before maxDuration (60s).
const DEADLINE_MS = 45_000;
// Less time than this left: a retry would likely be cut off anyway, so don't start one.
const MIN_TIME_FOR_RETRY_MS = 10_000;
const MAX_ATTEMPTS = 2;

// Created once per server instance. No retryOptions, so the SDK never retries by itself:
// an automatic retry after a 429 would only burn more of the free quota.
const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

const unavailable = () =>
  new AppError("AI_UNAVAILABLE", 503, "We couldn't analyze this right now. Try again in a minute.");

export async function analyzeWithGemini(
  input: AnalyzeInput,
): Promise<{ result: AnalysisResult; model: string }> {
  const deadline = Date.now() + DEADLINE_MS;
  const signal = AbortSignal.timeout(DEADLINE_MS);
  const prompt = buildUserPrompt(input);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let text: string | undefined;
    try {
      const response = await ai.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseJsonSchema: geminiResponseSchema,
          temperature: 0.2,
          maxOutputTokens: 4096,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: signal,
        },
      });
      text = response.text;
    } catch (error) {
      // Quota (429), Google outage, timeout or a bad key: not retried, retrying won't fix it.
      console.warn({ code: "AI_UNAVAILABLE", reason: describeGeminiError(error), attempt });
      throw unavailable();
    }

    // Only a bad answer is retried. The model's text is never logged (it echoes the CV).
    const result = parseAnalysisResult(text);
    if (result) return { result, model: env.GEMINI_MODEL };
    console.warn({ code: "AI_UNAVAILABLE", reason: "invalid_output", attempt });
    if (deadline - Date.now() < MIN_TIME_FOR_RETRY_MS) break;
  }
  throw unavailable();
}

// A short label for the logs. Never the error message: it can contain parts of the request.
function describeGeminiError(error: unknown): string {
  if (error instanceof ApiError) return `api_${error.status}`;
  if (error instanceof Error) {
    return error.name === "AbortError" || error.name === "TimeoutError" ? "timeout" : error.name;
  }
  return typeof error;
}
