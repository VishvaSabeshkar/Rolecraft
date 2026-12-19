import { z } from "zod";

export const MAX_SKILLS = 30;
export const TIP_COUNT = 3;
const MAX_SKILL_CHARS = 80;
const MAX_TIP_CHARS = 300;

// No control characters: Postgres jsonb rejects \u0000, and hidden characters
// in AI text could make a chip look like something it isn't.
const cleanText = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^\P{Cc}*$/u);

// "React" and "react " count once: keeps the first spelling the model used.
const skillList = z
  .array(cleanText(MAX_SKILL_CHARS))
  .max(MAX_SKILLS)
  .transform((skills) => {
    const seen = new Set<string>();
    return skills.filter((skill) => {
      const key = skill.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });

// The guard: whatever the model returns must pass this before we save or show it.
export const analysisResultSchema = z.object({
  score: z.number().int().min(0).max(100),
  matchedSkills: skillList,
  missingSkills: skillList,
  tips: z.array(cleanText(MAX_TIP_CHARS)).length(TIP_COUNT),
});

export type AnalysisResult = z.output<typeof analysisResultSchema>;

// The guide: sent to Gemini so it answers in this shape. Hand-written because Gemini
// accepts only part of JSON Schema (no maxLength, no pattern); Zod above still checks everything.
export const geminiResponseSchema = {
  type: "object",
  properties: {
    score: { type: "integer", minimum: 0, maximum: 100 },
    matchedSkills: { type: "array", items: { type: "string" }, maxItems: MAX_SKILLS },
    missingSkills: { type: "array", items: { type: "string" }, maxItems: MAX_SKILLS },
    tips: { type: "array", items: { type: "string" }, minItems: TIP_COUNT, maxItems: TIP_COUNT },
  },
  required: ["score", "matchedSkills", "missingSkills", "tips"],
  propertyOrdering: ["score", "matchedSkills", "missingSkills", "tips"],
} as const;

// Returns null for anything that isn't a valid result, so the caller can retry once.
export function parseAnalysisResult(text: string | undefined): AnalysisResult | null {
  if (!text) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const result = analysisResultSchema.safeParse(data);
  return result.success ? result.data : null;
}
