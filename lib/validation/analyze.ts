import { z } from "./zod";

// Shared by the form (character counters) and the API (the real check).
export const JOB_TITLE_MAX = 120;
export const CV_MIN = 100;
export const CV_MAX = 15_000;
export const JOB_DESCRIPTION_MIN = 100;
export const JOB_DESCRIPTION_MAX = 8_000;

// Long pasted text: newlines and tabs are fine, only the length is checked.
const pastedText = (label: string, min: number, max: number) =>
  z
    .string(`Paste the ${label}.`)
    .trim()
    .min(min, `The ${label} needs at least ${min} characters.`)
    .max(max, `The ${label} can have at most ${max.toLocaleString("en-US")} characters.`);

export const analyzeSchema = z.object({
  // Optional. Empty or missing becomes null, so the database never stores "".
  jobTitle: z
    .string("Job title must be text.")
    .trim()
    .max(JOB_TITLE_MAX, "Job title is too long.")
    // Invisible control characters can break the database insert.
    .regex(/^\P{Cc}*$/u, "Job title contains characters that aren't allowed.")
    .nullish()
    .transform((value) => value || null),
  cvText: pastedText("CV", CV_MIN, CV_MAX),
  jobDescription: pastedText("job description", JOB_DESCRIPTION_MIN, JOB_DESCRIPTION_MAX),
});

export type AnalyzeInput = z.infer<typeof analyzeSchema>;
