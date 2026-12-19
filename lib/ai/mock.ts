import "server-only";
import { AppError } from "@/lib/errors";
import type { AnalyzeInput } from "@/lib/validation/analyze";
import { analysisResultSchema, type AnalysisResult } from "./result-schema";

// Put this text in a CV to make the fake AI fail, so tests can check the AI_UNAVAILABLE path.
export const MOCK_FAIL_TRIGGER = "[mock:ai-fail]";

// A small fixed list is enough for tests: same input, same answer, every time.
const KNOWN_SKILLS = [
  "Python",
  "SQL",
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Docker",
  "AWS",
  "Git",
  "Power BI",
  "Excel",
  "Java",
];

const MOCK_DELAY_MS = 300; // Long enough for tests to see the loading state.

// Fake AI for tests (AI_PROVIDER=mock). No network, no API key, no quota.
// lib/env-schema.ts refuses this provider in production.
export async function analyzeWithMock(
  input: AnalyzeInput,
): Promise<{ result: AnalysisResult; model: string }> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

  if (input.cvText.includes(MOCK_FAIL_TRIGGER)) {
    throw new AppError(
      "AI_UNAVAILABLE",
      503,
      "We couldn't analyze this right now. Try again in a minute.",
    );
  }

  const has = (text: string, skill: string) => text.toLowerCase().includes(skill.toLowerCase());
  const wanted = KNOWN_SKILLS.filter((skill) => has(input.jobDescription, skill));
  const matchedSkills = wanted.filter((skill) => has(input.cvText, skill));
  const missingSkills = wanted.filter((skill) => !has(input.cvText, skill));
  const score = wanted.length ? Math.round((matchedSkills.length / wanted.length) * 100) : 50;

  // Same guard as the real AI, so the mock can never return something Gemini couldn't.
  const result = analysisResultSchema.parse({
    score,
    matchedSkills,
    missingSkills,
    tips: [
      "Mock tip: put the skills from the job description near the top of your CV.",
      "Mock tip: add a number to one achievement, such as time saved or users served.",
      "Mock tip: use the job title from the advert in your CV summary.",
    ],
  });
  return { result, model: "mock" };
}
