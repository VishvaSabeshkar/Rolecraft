"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { Analysis } from "@/lib/services/analysis";
import type { Usage } from "@/lib/services/usage";
import {
  analyzeSchema,
  CV_MAX,
  JOB_DESCRIPTION_MAX,
  JOB_TITLE_MAX,
} from "@/lib/validation/analyze";
import { AnalysisResult } from "./AnalysisResult";
import { AnalysisSkeleton } from "./AnalysisSkeleton";
import { CvFileUpload } from "./CvFileUpload";
import { DashboardHero } from "./DashboardHero";
import { HowItWorks } from "./HowItWorks";
import { UsedUpState } from "./UsedUpState";

type ApiError = { code: string; message: string; fields?: Record<string, string> };
type ApiResponse = { analysis: Analysis; usage: Usage; error: ApiError };

const CONNECTION_ERROR: ApiError = {
  code: "CONNECTION",
  message: "We couldn't reach RoleCraft. Check your connection and try again.",
};

export function AnalyzeForm({ name, initialUsage }: { name: string; initialUsage: Usage }) {
  const router = useRouter();
  const [usage, setUsage] = useState(initialUsage);
  const [lengths, setLengths] = useState({ cvText: 0, jobDescription: 0 });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [limitHit, setLimitHit] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const cvBox = useRef<HTMLTextAreaElement>(null);
  const usedUp = usage.used >= usage.limit;
  const showGeneralError = error && !Object.keys(error.fields ?? {}).length;

  // Move keyboard and screen-reader focus to the new result.
  useEffect(() => {
    if (analysis) resultHeading.current?.focus();
  }, [analysis]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    // Same rules as the server, so simple mistakes don't use a request.
    const check = analyzeSchema.safeParse(values);
    if (!check.success) {
      const fields = Object.fromEntries(
        Object.entries(z.flattenError(check.error).fieldErrors).map(([k, v]) => [k, v?.[0] ?? ""]),
      );
      setError({ code: "VALIDATION_ERROR", message: "Please fix the fields above.", fields });
      return;
    }

    setPending(true);
    setError(null);
    setAnalysis(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json()) as ApiResponse;
      if (response.ok) {
        setAnalysis(body.analysis);
        setUsage(body.usage);
      } else if (body.error.code === "UNAUTHENTICATED") {
        router.replace("/login");
        return;
      } else if (body.error.code === "LIMIT_REACHED") {
        setLimitHit(true);
        setUsage({ ...usage, used: usage.limit });
      } else {
        setError(body.error);
      }
    } catch {
      setError(CONNECTION_ERROR);
    }
    setPending(false);
  }

  const countLength = (name: keyof typeof lengths) => (e: { target: { value: string } }) =>
    setLengths((current) => ({ ...current, [name]: e.target.value.length }));

  return (
    <div className="flex flex-col gap-8">
      <DashboardHero name={name} usage={usage} />
      <HowItWorks />
      {usedUp ? (
        <UsedUpState justHitLimit={limitHit} />
      ) : (
        // method="post" + noValidate: same reasons as the login form (Chapter 2).
        <form
          method="post"
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 rounded-[32px] bg-soft p-6 shadow-raised sm:p-8"
        >
          <h2 className="text-2xl font-semibold tracking-tight">New analysis</h2>

          {/* A disabled fieldset locks every box while the analysis runs. */}
          <fieldset disabled={pending} className="flex flex-col gap-6">
            <Input
              label="Job title (optional)"
              name="jobTitle"
              maxLength={JOB_TITLE_MAX}
              autoComplete="off"
              placeholder="e.g. Junior Data Analyst"
              error={error?.fields?.jobTitle}
            />
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="flex flex-col gap-3">
                <Textarea
                  ref={cvBox}
                  label="Your CV"
                  name="cvText"
                  placeholder="Paste the text of your CV here…"
                  length={lengths.cvText}
                  max={CV_MAX}
                  onChange={countLength("cvText")}
                  error={error?.fields?.cvText}
                />
                <CvFileUpload
                  onText={(text) => {
                    if (cvBox.current) cvBox.current.value = text;
                    setLengths((current) => ({ ...current, cvText: text.length }));
                  }}
                />
              </div>
              <Textarea
                label="Job description"
                name="jobDescription"
                placeholder="Paste the job advert here…"
                length={lengths.jobDescription}
                max={JOB_DESCRIPTION_MAX}
                onChange={countLength("jobDescription")}
                error={error?.fields?.jobDescription}
              />
            </div>
          </fieldset>

          <p className="text-xs text-ink-muted">
            Don&apos;t paste phone numbers, addresses or ID numbers. Text is processed by Google
            Gemini and is not saved by RoleCraft.{" "}
            <Link href="/how-it-works#your-data" className="text-link underline underline-offset-2">
              How we handle your data
            </Link>
          </p>

          {showGeneralError && (
            <p role="alert" className="text-sm text-danger">
              {error.message}
            </p>
          )}

          <Button
            type="submit"
            variant="accent"
            disabled={pending}
            className="group h-12 px-10 text-base sm:self-start"
          >
            {pending ? "Analyzing…" : "Analyze CV"}
            {!pending && (
              <span
                aria-hidden
                className="ml-2 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            )}
          </Button>
        </form>
      )}

      {pending && <AnalysisSkeleton />}
      {analysis && <AnalysisResult analysis={analysis} headingRef={resultHeading} />}
    </div>
  );
}
